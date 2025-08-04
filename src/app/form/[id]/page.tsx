import { createClient } from '@/lib/supabase-server'
import { FormRenderer } from '@/components/form-renderer/form-renderer'
import { notFound } from 'next/navigation'

interface FormPageProps {
  params: {
    id: string
  }
}

export default async function FormPage({ params }: FormPageProps) {
  const supabase = createClient()

  // Get form data (only published forms)
  const { data: form, error: formError } = await supabase
    .from('forms')
    .select('*')
    .eq('id', params.id)
    .eq('status', 'published')
    .single()

  if (formError || !form) {
    notFound()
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
    <FormRenderer 
      form={form} 
      questions={questions || []} 
    />
  )
}

