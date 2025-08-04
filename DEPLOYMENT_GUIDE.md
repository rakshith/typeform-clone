# Deployment Guide

This guide will help you deploy the FormBuilder application to production.

## Prerequisites

Before deploying, you'll need:

1. **Supabase Project**: Create a new project at [supabase.com](https://supabase.com)
2. **Stripe Account**: Set up at [stripe.com](https://stripe.com) for payment processing
3. **Deployment Platform**: Vercel (recommended), Netlify, or similar

## Step 1: Set Up Supabase

### 1.1 Create Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Choose a region close to your users
3. Set a strong database password

### 1.2 Set Up Database Schema
1. Go to SQL Editor in your Supabase dashboard
2. Copy the entire contents of `database_schema.sql`
3. Paste and execute the SQL to create all tables and policies

### 1.3 Get API Keys
1. Go to Settings > API in your Supabase dashboard
2. Copy the Project URL and anon public key
3. Copy the service_role secret key (keep this secure!)

## Step 2: Set Up Stripe

### 2.1 Create Stripe Account
1. Sign up at [stripe.com](https://stripe.com)
2. Complete account verification
3. Go to Developers > API keys

### 2.2 Get API Keys
1. Copy your Publishable key (starts with `pk_`)
2. Copy your Secret key (starts with `sk_`)
3. For testing, use test keys (they contain `test`)

### 2.3 Set Up Webhook
1. Go to Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy the webhook signing secret

## Step 3: Deploy to Vercel

### 3.1 Connect Repository
1. Go to [vercel.com](https://vercel.com) and sign up
2. Import your Git repository
3. Vercel will auto-detect it's a Next.js project

### 3.2 Set Environment Variables
In your Vercel project settings, add these environment variables:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Next.js
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=your_random_secret_string
```

### 3.3 Deploy
1. Click "Deploy" in Vercel
2. Wait for the build to complete
3. Your app will be live at the provided URL

## Step 4: Configure Stripe Webhook

After deployment:
1. Update your Stripe webhook endpoint URL to your live domain
2. Test the webhook by making a test purchase
3. Check Stripe dashboard for successful webhook deliveries

## Step 5: Configure Supabase Auth

### 5.1 Set Site URL
1. Go to Authentication > Settings in Supabase
2. Set Site URL to your live domain: `https://yourdomain.com`

### 5.2 Add Redirect URLs
Add these redirect URLs:
- `https://yourdomain.com/auth/callback`
- `https://yourdomain.com/dashboard`

## Step 6: Test Your Deployment

### 6.1 Basic Functionality
- [ ] Homepage loads correctly
- [ ] User registration works
- [ ] User login works
- [ ] Dashboard is accessible after login
- [ ] Form creation works
- [ ] Form builder interface loads

### 6.2 Payment Flow
- [ ] Billing page displays plans
- [ ] Checkout process works
- [ ] Webhook receives events
- [ ] User plan updates after payment

### 6.3 Form Functionality
- [ ] Forms can be published
- [ ] Public form URLs work
- [ ] Form submissions are saved
- [ ] Responses appear in dashboard

## Troubleshooting

### Common Issues

**1. Supabase Connection Errors**
- Check your environment variables are correct
- Ensure your Supabase project is not paused
- Verify RLS policies are set up correctly

**2. Stripe Webhook Failures**
- Check webhook endpoint URL is correct
- Verify webhook secret matches
- Check Vercel function logs for errors

**3. Authentication Issues**
- Ensure Site URL is set correctly in Supabase
- Check redirect URLs are configured
- Verify middleware is working

**4. Build Failures**
- Check all dependencies are installed
- Ensure TypeScript types are correct
- Verify environment variables are set

### Getting Help

If you encounter issues:
1. Check the browser console for errors
2. Review Vercel function logs
3. Check Supabase logs
4. Verify Stripe webhook logs

## Security Checklist

Before going live:
- [ ] Use production Stripe keys (not test keys)
- [ ] Set strong NEXTAUTH_SECRET
- [ ] Enable RLS on all Supabase tables
- [ ] Use HTTPS for all URLs
- [ ] Verify webhook signatures
- [ ] Set up monitoring and alerts

## Performance Optimization

For better performance:
- [ ] Enable Vercel Analytics
- [ ] Set up CDN for static assets
- [ ] Optimize images
- [ ] Enable database connection pooling
- [ ] Set up caching where appropriate

## Monitoring

Set up monitoring for:
- Application uptime
- Database performance
- Payment processing
- Error rates
- User activity

Your FormBuilder application is now ready for production use!

