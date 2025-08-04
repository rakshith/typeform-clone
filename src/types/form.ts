export type QuestionType = 
  | 'short_text'
  | 'long_text'
  | 'multiple_choice'
  | 'single_choice'
  | 'rating'
  | 'email'
  | 'number'
  | 'date'
  | 'yes_no'
  | 'file_upload'

export interface Question {
  id: string
  form_id: string
  type: QuestionType
  content: string
  order: number
  is_required: boolean
  options: Record<string, any>
  logic_jump_rules: Record<string, any>
}

export interface Form {
  id: string
  user_id: string
  title: string
  description?: string
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at: string
  settings: Record<string, any>
  questions?: Question[]
}

export interface Response {
  id: string
  form_id: string
  submitted_at: string
  respondent_id?: string
  ip_address?: string
  answers?: Answer[]
}

export interface Answer {
  id: string
  response_id: string
  question_id: string
  value: string
}

export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
  plan_id: string
}

export interface SubscriptionPlan {
  id: string
  name: string
  price: number
  features: Record<string, any>
  created_at: string
  updated_at: string
}

export interface UserSubscription {
  id: string
  user_id: string
  plan_id: string
  start_date: string
  end_date?: string
  status: 'active' | 'cancelled' | 'expired'
  stripe_customer_id?: string
  stripe_subscription_id?: string
}

