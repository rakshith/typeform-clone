import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { FormBuilder } from '@/components/form-builder/form-builder'

interface FormEditPageProps {
  params: {
    id: string
  }
}

export default async function FormEditPage({ params }: FormEditPageProps) {
  const supabase = createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get form data
  const { data: form, error: formError } = await supabase
    .from('forms')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (formError || !form) {
    redirect('/dashboard/forms')
  }

  // Get questions for this form
  const { data: questions, error: questionsError } = await supabase
    .from('questions')
    .select('*')
    .eq('form_id', params.id)
    .order('order', { ascending: true })

  if (questionsError) {
    console.error('Error fetching questions:', questionsError)
  }

  return (
    <div>
      <FormBuilder 
        form={form} 
        questions={questions || []} 
      />
    </div>
  )
}

