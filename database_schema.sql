-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create subscription_plans table first (referenced by users)
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    features JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default subscription plans
INSERT INTO subscription_plans (name, price, features) VALUES
('Free', 0.00, '{"max_forms": 3, "max_responses_per_month": 100, "custom_domains": false, "remove_branding": false}'),
('Basic', 25.00, '{"max_forms": 100, "max_responses_per_month": 1000, "custom_domains": false, "remove_branding": true}'),
('Pro', 83.00, '{"max_forms": -1, "max_responses_per_month": 10000, "custom_domains": true, "remove_branding": true}'),
('Enterprise', 166.00, '{"max_forms": -1, "max_responses_per_month": -1, "custom_domains": true, "remove_branding": true, "priority_support": true}');

-- Create users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    plan_id UUID REFERENCES subscription_plans(id) DEFAULT (SELECT id FROM subscription_plans WHERE name = 'Free')
);

-- Create forms table
CREATE TABLE forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    settings JSONB DEFAULT '{}'
);

-- Create questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('short_text', 'long_text', 'multiple_choice', 'single_choice', 'rating', 'email', 'number', 'date', 'yes_no', 'file_upload')),
    content TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT FALSE,
    options JSONB DEFAULT '{}',
    logic_jump_rules JSONB DEFAULT '{}'
);

-- Create responses table
CREATE TABLE responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    respondent_id UUID REFERENCES users(id) ON DELETE SET NULL,
    ip_address INET
);

-- Create answers table
CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    response_id UUID NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    value TEXT
);

-- Create user_subscriptions table
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES subscription_plans(id),
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT
);

-- Create form_responses_daily_counts table for analytics
CREATE TABLE form_responses_daily_counts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    UNIQUE(form_id, date)
);

-- Create indexes for better performance
CREATE INDEX idx_forms_user_id ON forms(user_id);
CREATE INDEX idx_questions_form_id ON questions(form_id);
CREATE INDEX idx_questions_order ON questions(form_id, "order");
CREATE INDEX idx_responses_form_id ON responses(form_id);
CREATE INDEX idx_responses_submitted_at ON responses(submitted_at);
CREATE INDEX idx_answers_response_id ON answers(response_id);
CREATE INDEX idx_answers_question_id ON answers(question_id);
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_form_responses_daily_counts_form_date ON form_responses_daily_counts(form_id, date);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_responses_daily_counts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies

-- Users can only see and update their own profile
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Users can only see and manage their own forms
CREATE POLICY "Users can view own forms" ON forms FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own forms" ON forms FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own forms" ON forms FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own forms" ON forms FOR DELETE USING (auth.uid() = user_id);

-- Users can only see and manage questions for their own forms
CREATE POLICY "Users can view questions for own forms" ON questions FOR SELECT USING (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = questions.form_id AND forms.user_id = auth.uid())
);
CREATE POLICY "Users can insert questions for own forms" ON questions FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = questions.form_id AND forms.user_id = auth.uid())
);
CREATE POLICY "Users can update questions for own forms" ON questions FOR UPDATE USING (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = questions.form_id AND forms.user_id = auth.uid())
);
CREATE POLICY "Users can delete questions for own forms" ON questions FOR DELETE USING (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = questions.form_id AND forms.user_id = auth.uid())
);

-- Anyone can submit responses to published forms, but users can only view responses to their own forms
CREATE POLICY "Anyone can insert responses" ON responses FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = responses.form_id AND forms.status = 'published')
);
CREATE POLICY "Users can view responses to own forms" ON responses FOR SELECT USING (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = responses.form_id AND forms.user_id = auth.uid())
);

-- Anyone can insert answers for responses they create, users can view answers to their own forms
CREATE POLICY "Anyone can insert answers" ON answers FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM responses r
        JOIN forms f ON f.id = r.form_id
        WHERE r.id = answers.response_id AND f.status = 'published'
    )
);
CREATE POLICY "Users can view answers to own forms" ON answers FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM responses r
        JOIN forms f ON f.id = r.form_id
        WHERE r.id = answers.response_id AND f.user_id = auth.uid()
    )
);

-- Users can only see their own subscriptions
CREATE POLICY "Users can view own subscriptions" ON user_subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own subscriptions" ON user_subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own subscriptions" ON user_subscriptions FOR UPDATE USING (auth.uid() = user_id);

-- Users can only see daily counts for their own forms
CREATE POLICY "Users can view daily counts for own forms" ON form_responses_daily_counts FOR SELECT USING (
    EXISTS (SELECT 1 FROM forms WHERE forms.id = form_responses_daily_counts.form_id AND forms.user_id = auth.uid())
);

-- Subscription plans are readable by everyone (for pricing page)
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view subscription plans" ON subscription_plans FOR SELECT TO authenticated, anon USING (true);

-- Function to automatically create user profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers to update updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_forms_updated_at BEFORE UPDATE ON forms FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscription_plans_updated_at BEFORE UPDATE ON subscription_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

