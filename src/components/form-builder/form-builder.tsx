'use client'

import { useState, useEffect } from 'react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Form, Question, QuestionType } from '@/types/form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { QuestionEditor } from './question-editor'
import { questionTypes, getQuestionTypeConfig } from './question-types'
import { Plus, Save, Eye, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface FormBuilderProps {
  form: Form
  questions: Question[]
}

export function FormBuilder({ form: initialForm, questions: initialQuestions }: FormBuilderProps) {
  const [form, setForm] = useState<Form>(initialForm)
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)
  const [saving, setSaving] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  
  const supabase = createClient()
  const router = useRouter()

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const addQuestion = (type: QuestionType) => {
    const questionConfig = getQuestionTypeConfig(type)
    if (!questionConfig) return

    const newQuestion: Question = {
      id: `temp-${Date.now()}`,
      form_id: form.id,
      type,
      content: 'Untitled Question',
      order: questions.length,
      is_required: false,
      options: questionConfig.defaultOptions,
      logic_jump_rules: {}
    }

    setQuestions([...questions, newQuestion])
  }

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => 
      q.id === questionId ? { ...q, ...updates } : q
    ))
  }

  const deleteQuestion = (questionId: string) => {
    setQuestions(questions.filter(q => q.id !== questionId))
  }

  const duplicateQuestion = (questionId: string) => {
    const question = questions.find(q => q.id === questionId)
    if (!question) return

    const newQuestion: Question = {
      ...question,
      id: `temp-${Date.now()}`,
      content: `${question.content} (Copy)`,
      order: question.order + 1
    }

    const newQuestions = [...questions]
    newQuestions.splice(question.order + 1, 0, newQuestion)
    
    // Update order for subsequent questions
    newQuestions.forEach((q, index) => {
      q.order = index
    })

    setQuestions(newQuestions)
  }

  const handleDragEnd = (event: any) => {
    const { active, over } = event

    if (active.id !== over.id) {
      setQuestions((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id)
        const newIndex = items.findIndex(item => item.id === over.id)
        
        const newItems = arrayMove(items, oldIndex, newIndex)
        
        // Update order
        newItems.forEach((item, index) => {
          item.order = index
        })
        
        return newItems
      })
    }
  }

  const saveForm = async () => {
    setSaving(true)
    try {
      // Update form
      const { error: formError } = await supabase
        .from('forms')
        .update({
          title: form.title,
          description: form.description,
          settings: form.settings,
          updated_at: new Date().toISOString()
        })
        .eq('id', form.id)

      if (formError) throw formError

      // Delete existing questions
      const { error: deleteError } = await supabase
        .from('questions')
        .delete()
        .eq('form_id', form.id)

      if (deleteError) throw deleteError

      // Insert new questions
      const questionsToInsert = questions.map(q => ({
        form_id: form.id,
        type: q.type,
        content: q.content,
        order: q.order,
        is_required: q.is_required,
        options: q.options,
        logic_jump_rules: q.logic_jump_rules
      }))

      if (questionsToInsert.length > 0) {
        const { error: insertError } = await supabase
          .from('questions')
          .insert(questionsToInsert)

        if (insertError) throw insertError
      }

      toast.success('Form saved successfully!')
    } catch (error: any) {
      toast.error('Error saving form: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const publishForm = async () => {
    try {
      const { error } = await supabase
        .from('forms')
        .update({ status: 'published' })
        .eq('id', form.id)

      if (error) throw error

      setForm({ ...form, status: 'published' })
      toast.success('Form published successfully!')
    } catch (error: any) {
      toast.error('Error publishing form: ' + error.message)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Form Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Form Builder</CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open(`/form/${form.id}`, '_blank')}
              >
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </Button>
              <Button onClick={saveForm} disabled={saving}>
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Saving...' : 'Save'}
              </Button>
              {form.status === 'draft' && (
                <Button onClick={publishForm}>
                  Publish
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Form Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Enter form title..."
                className="text-lg font-medium"
              />
            </div>
            <div>
              <Label>Description (Optional)</Label>
              <Textarea
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Enter form description..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Settings */}
      {showSettings && (
        <Card>
          <CardHeader>
            <CardTitle>Form Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label>Welcome Screen Title</Label>
                <Input
                  value={form.settings?.welcomeScreen?.title || ''}
                  onChange={(e) => setForm({
                    ...form,
                    settings: {
                      ...form.settings,
                      welcomeScreen: {
                        ...form.settings?.welcomeScreen,
                        title: e.target.value
                      }
                    }
                  })}
                  placeholder="Welcome to our form"
                />
              </div>
              <div>
                <Label>Thank You Message</Label>
                <Textarea
                  value={form.settings?.thankYouScreen?.message || ''}
                  onChange={(e) => setForm({
                    ...form,
                    settings: {
                      ...form.settings,
                      thankYouScreen: {
                        ...form.settings?.thankYouScreen,
                        message: e.target.value
                      }
                    }
                  })}
                  placeholder="Thank you for your response!"
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Questions */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={questions.map(q => q.id)} strategy={verticalListSortingStrategy}>
          {questions.map((question) => (
            <QuestionEditor
              key={question.id}
              question={question}
              onUpdate={(updatedQuestion) => updateQuestion(question.id, updatedQuestion)}
              onDelete={() => deleteQuestion(question.id)}
              onDuplicate={() => duplicateQuestion(question.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      {/* Add Question */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="text-lg font-medium mb-4">Add a Question</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {questionTypes.map((type) => (
                <Button
                  key={type.type}
                  variant="outline"
                  onClick={() => addQuestion(type.type)}
                  className="h-20 flex flex-col items-center justify-center space-y-2"
                >
                  <type.icon className="h-6 w-6" />
                  <span className="text-xs">{type.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

