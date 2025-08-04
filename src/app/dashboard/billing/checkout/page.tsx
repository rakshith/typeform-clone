'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { getStripe } from '@/lib/stripe'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function CheckoutPage() {
  const [plan, setPlan] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const planId = searchParams.get('plan')
  const supabase = createClient()

  useEffect(() => {
    if (!planId) {
      router.push('/dashboard/billing')
      return
    }

    fetchPlan()
  }, [planId])

  const fetchPlan = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('id', planId)
        .single()

      if (error) throw error
      setPlan(data)
    } catch (error: any) {
      toast.error('Error loading plan details')
      router.push('/dashboard/billing')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckout = async () => {
    setProcessing(true)

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planId }),
      })

      const { sessionId, error } = await response.json()

      if (error) {
        throw new Error(error)
      }

      const stripe = await getStripe()
      if (!stripe) {
        throw new Error('Stripe failed to load')
      }

      const { error: stripeError } = await stripe.redirectToCheckout({
        sessionId,
      })

      if (stripeError) {
        throw new Error(stripeError.message)
      }
    } catch (error: any) {
      toast.error('Error starting checkout: ' + error.message)
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Plan not found</h1>
        <Link href="/dashboard/billing">
          <Button className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Billing
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <Link href="/dashboard/billing" className="inline-flex items-center text-blue-600 hover:text-blue-800">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Billing
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mt-4">Upgrade to {plan.name}</h1>
        <p className="text-gray-600 mt-2">
          Complete your subscription upgrade
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
          <CardDescription>
            Review your subscription details before proceeding
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between py-4 border-b">
            <div>
              <h3 className="text-lg font-semibold">{plan.name} Plan</h3>
              <p className="text-gray-600">Monthly subscription</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">${plan.price}</div>
              <div className="text-sm text-gray-600">per month</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium">What's included:</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {plan.features?.max_forms === -1 ? 'Unlimited' : plan.features?.max_forms} forms</li>
              <li>• {plan.features?.max_responses_per_month === -1 ? 'Unlimited' : plan.features?.max_responses_per_month} responses per month</li>
              {plan.features?.custom_domains && <li>• Custom domains</li>}
              {plan.features?.remove_branding && <li>• Remove FormBuilder branding</li>}
              {plan.features?.priority_support && <li>• Priority customer support</li>}
            </ul>
          </div>

          <div className="pt-4">
            <Button 
              onClick={handleCheckout} 
              disabled={processing}
              className="w-full"
              size="lg"
            >
              {processing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Subscribe for $${plan.price}/month`
              )}
            </Button>
            <p className="text-xs text-gray-500 text-center mt-2">
              You can cancel your subscription at any time
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-sm text-gray-600">
            <p>🔒 Secure payment powered by Stripe</p>
            <p className="mt-1">Your payment information is encrypted and secure</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

