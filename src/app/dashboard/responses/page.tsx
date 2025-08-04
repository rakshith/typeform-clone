import { createClient } from '@/lib/supabase-server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileText, Download, Eye } from 'lucide-react'
import Link from 'next/link'

export default async function ResponsesPage() {
  const supabase = createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get user's forms
  const { data: forms } = await supabase
    .from('forms')
    .select('id, title')
    .eq('user_id', user.id)
    .order('title')

  // Get responses for user's forms
  const { data: responses } = await supabase
    .from('responses')
    .select(`
      *,
      forms!inner(id, title, user_id),
      answers(
        *,
        questions(content, type)
      )
    `)
    .eq('forms.user_id', user.id)
    .order('submitted_at', { ascending: false })
    .limit(50)

  const totalResponses = responses?.length || 0
  const formsWithResponses = new Set(responses?.map(r => r.form_id)).size

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Responses</h1>
          <p className="text-gray-600 mt-2">
            View and manage all form responses
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalResponses}</div>
            <p className="text-xs text-muted-foreground">
              Across all forms
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Forms</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formsWithResponses}</div>
            <p className="text-xs text-muted-foreground">
              Forms with responses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {responses?.filter(r => {
                const responseDate = new Date(r.submitted_at)
                const now = new Date()
                return responseDate.getMonth() === now.getMonth() && 
                       responseDate.getFullYear() === now.getFullYear()
              }).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              New responses
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Responses Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Responses</CardTitle>
              <CardDescription>
                Latest form submissions from your audience
              </CardDescription>
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by form" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Forms</SelectItem>
                {forms?.map((form) => (
                  <SelectItem key={form.id} value={form.id}>
                    {form.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {responses && responses.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Form</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Answers</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {responses.map((response) => (
                  <TableRow key={response.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{response.forms.title}</div>
                        <div className="text-sm text-gray-500">
                          {response.answers?.length || 0} answers
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {new Date(response.submitted_at).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(response.submitted_at).toLocaleTimeString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {response.answers?.slice(0, 2).map((answer: any) => (
                          <div key={answer.id} className="text-sm">
                            <span className="font-medium">{answer.questions?.content}:</span>{' '}
                            <span className="text-gray-600">
                              {answer.value.length > 50 
                                ? `${answer.value.substring(0, 50)}...` 
                                : answer.value
                              }
                            </span>
                          </div>
                        ))}
                        {(response.answers?.length || 0) > 2 && (
                          <div className="text-xs text-gray-500">
                            +{(response.answers?.length || 0) - 2} more answers
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm">
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No responses yet</h3>
              <p className="mt-2 text-gray-500">
                Responses will appear here once people start filling out your forms.
              </p>
              <div className="mt-6">
                <Link href="/dashboard/forms">
                  <Button>
                    View Your Forms
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

