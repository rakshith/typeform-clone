# FormBuilder - Typeform Clone

A modern, full-featured form builder application built with Next.js, Supabase, and Stripe. Create beautiful, interactive forms with a drag-and-drop interface and collect responses with powerful analytics.

## Features

### 🎨 Form Builder
- **Drag & Drop Interface**: Intuitive form building experience
- **10+ Question Types**: Text, multiple choice, rating, email, number, date, and more
- **Real-time Preview**: See your form as you build it
- **Conditional Logic**: Smart form flows based on user responses
- **Custom Branding**: Personalize forms with your brand colors and logo

### 📊 Response Management
- **Real-time Analytics**: Track responses and completion rates
- **Export Data**: Download responses in CSV format
- **Response Filtering**: Filter and search through submissions
- **Visual Reports**: Charts and graphs for better insights

### 💳 SaaS Features
- **Multiple Plans**: Free, Basic, Pro, and Enterprise tiers
- **Stripe Integration**: Secure payment processing
- **Usage Tracking**: Monitor form and response limits
- **Subscription Management**: Easy plan upgrades and downgrades

### 🔐 Security & Authentication
- **Supabase Auth**: Secure user authentication
- **Row Level Security**: Data protection at the database level
- **GDPR Compliant**: Privacy-focused data handling

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **UI Components**: Shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Payments**: Stripe
- **Deployment**: Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Stripe account (for payments)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd typeform-clone
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project
   - Run the SQL schema from `database_schema.sql` in your Supabase SQL editor
   - Get your project URL and anon key from Settings > API

4. **Set up Stripe**
   - Create a Stripe account
   - Get your publishable and secret keys from the dashboard
   - Set up webhook endpoint for subscription events

5. **Configure environment variables**
   Copy `.env.local` and fill in your actual values:
   ```bash
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # Stripe
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Setup

The application uses PostgreSQL through Supabase. Run the provided SQL schema to set up all necessary tables:

1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `database_schema.sql`
4. Run the query

This will create:
- User profiles and authentication
- Forms and questions tables
- Response collection system
- Subscription plans and billing
- Row Level Security policies

## Stripe Webhook Setup

For subscription management to work properly, set up a Stripe webhook:

1. Go to Stripe Dashboard > Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy the webhook secret to your environment variables

## Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
2. **Add environment variables** in Vercel dashboard
3. **Deploy** - Vercel will automatically build and deploy

### Other Platforms

The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── dashboard/         # Protected dashboard pages
│   ├── form/             # Public form display
│   └── api/              # API routes
├── components/           # Reusable components
│   ├── dashboard/        # Dashboard-specific components
│   ├── form-builder/     # Form builder components
│   ├── form-renderer/    # Form display components
│   └── ui/               # Shadcn/ui components
├── lib/                  # Utility functions
│   ├── supabase.ts       # Supabase client config
│   └── stripe.ts         # Stripe config
└── types/                # TypeScript type definitions
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@formbuilder.com or join our Discord community.

## Roadmap

- [ ] Advanced analytics dashboard
- [ ] Form templates marketplace
- [ ] API for developers
- [ ] Mobile app
- [ ] Advanced conditional logic
- [ ] Integration marketplace
- [ ] White-label solutions

---

Built with ❤️ using Next.js, Supabase, and Stripe.

