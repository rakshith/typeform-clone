import { createClient } from '@/lib/supabase-server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Crown, Zap, Star } from 'lucide-react'
import Link from 'next/link'

export default async function BillingPage() {
  const supabase = createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get user's current plan
  const { data: userProfile } = await supabase
    .from('users')
    .select(`
      *,
      subscription_plans(*)
    `)
    .eq('id', user.id)
    .single()

  // Get all available plans
  const { data: plans } = await supabase
    .from('subscription_plans')
    .select('*')
    .order('price', { ascending: true })

  const currentPlan = userProfile?.subscription_plans

  const planIcons = {
    'Free': null,
    'Basic': Zap,
    'Pro': Crown,
    'Enterprise': Star
  }

  const planColors = {
    'Free': 'bg-gray-100 text-gray-800',
    'Basic': 'bg-blue-100 text-blue-800',
    'Pro': 'bg-purple-100 text-purple-800',
    'Enterprise': 'bg-gold-100 text-gold-800'
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Billing & Subscription</h1>
        <p className="text-gray-600 mt-2">
          Manage your subscription and billing information
        </p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>
            Your active subscription plan and usage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-full ${planColors[currentPlan?.name as keyof typeof planColors] || 'bg-gray-100'}`}>
                {currentPlan?.name && planIcons[currentPlan.name as keyof typeof planIcons] && 
                  React.createElement(planIcons[currentPlan.name as keyof typeof planIcons]!, { className: 'h-6 w-6' })
                }
              </div>
              <div>
                <h3 className="text-xl font-semibold">{currentPlan?.name || 'Free'} Plan</h3>
                <p className="text-gray-600">
                  ${currentPlan?.price || 0}/month
                </p>
              </div>
            </div>
            {currentPlan?.name !== 'Enterprise' && (
              <Button>
                Upgrade Plan
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Usage Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Usage This Month</CardTitle>
          <CardDescription>
            Track your current usage against plan limits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">3</div>
              <p className="text-sm text-gray-600">Forms Created</p>
              <p className="text-xs text-gray-500">
                of {currentPlan?.features?.max_forms === -1 ? 'unlimited' : currentPlan?.features?.max_forms || 3}
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">45</div>
              <p className="text-sm text-gray-600">Responses</p>
              <p className="text-xs text-gray-500">
                of {currentPlan?.features?.max_responses_per_month === -1 ? 'unlimited' : currentPlan?.features?.max_responses_per_month || 100}
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">2.1GB</div>
              <p className="text-sm text-gray-600">Storage Used</p>
              <p className="text-xs text-gray-500">of 5GB</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans?.map((plan) => {
            const Icon = planIcons[plan.name as keyof typeof planIcons]
            const isCurrentPlan = currentPlan?.id === plan.id
            
            return (
              <Card key={plan.id} className={`relative ${isCurrentPlan ? 'ring-2 ring-blue-500' : ''}`}>
                {isCurrentPlan && (
                  <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    Current Plan
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <div className={`mx-auto p-3 rounded-full w-fit ${planColors[plan.name as keyof typeof planColors] || 'bg-gray-100'}`}>
                    {Icon && <Icon className="h-6 w-6" />}
                  </div>
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="text-3xl font-bold">
                    ${plan.price}
                    <span className="text-lg font-normal text-gray-600">/month</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-sm">
                        {plan.features?.max_forms === -1 ? 'Unlimited' : plan.features?.max_forms} forms
                      </span>
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-sm">
                        {plan.features?.max_responses_per_month === -1 ? 'Unlimited' : plan.features?.max_responses_per_month} responses/month
                      </span>
                    </li>
                    {plan.features?.custom_domains && (
                      <li className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-sm">Custom domains</span>
                      </li>
                    )}
                    {plan.features?.remove_branding && (
                      <li className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-sm">Remove branding</span>
                      </li>
                    )}
                    {plan.features?.priority_support && (
                      <li className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-sm">Priority support</span>
                      </li>
                    )}
                  </ul>
                  
                  {isCurrentPlan ? (
                    <Button variant="outline" className="w-full" disabled>
                      Current Plan
                    </Button>
                  ) : plan.price === 0 ? (
                    <Button variant="outline" className="w-full">
                      Downgrade
                    </Button>
                  ) : (
                    <Link href={`/dashboard/billing/checkout?plan=${plan.id}`}>
                      <Button className="w-full">
                        {currentPlan && currentPlan.price < plan.price ? 'Upgrade' : 'Select Plan'}
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

