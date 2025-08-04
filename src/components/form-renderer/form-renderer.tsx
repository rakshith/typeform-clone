'use client'

import { useState } from 'react'
import { Form, Question, Answer } from '@/types/form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@/lib/supabase'
import { toast } from 'sonner'
import { ArrowRight, ArrowLeft, Star } from 'lucide-react'

interface FormRendererProps {
  form: Form
  questions: Question[]
}

export function FormRenderer({ form, questions }: FormRendererProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1) // -1 for welcome screen
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const supabase = createClient()

  const currentQuestion = currentQuestionIndex >= 0 ? questions[currentQuestionIndex] : null
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const canProceed = currentQuestion ? isAnswerValid(currentQuestion) : true

  function isAnswerValid(question: Question): boolean {
    if (!question.is_required) return true
    
    const answer = answers[question.id]
    if (!answer) return false
    
    if (Array.isArray(answer)) {
      return answer.length > 0
    }
    
    return answer.toString().trim().length > 0
  }

  const updateAnswer = (questionId: string, value: string | string[]) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }))
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const previousQuestion = () => {
    if (currentQuestionIndex > -1) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const submitForm = async () => {
    setSubmitting(true)
    
    try {
      // Create response record
      const { data: response, error: responseError } = await supabase
        .from('responses')
        .insert({
          form_id: form.id,
          ip_address: null // You might want to get this from a service
        })
        .select()
        .single()

      if (responseError) throw responseError

      // Create answer records
      const answersToInsert = Object.entries(answers).map(([questionId, value]) => ({
        response_id: response.id,
        question_id: questionId,
        value: Array.isArray(value) ? value.join(',') : value.toString()
      }))

      if (answersToInsert.length > 0) {
        const { error: answersError } = await supabase
          .from('answers')
          .insert(answersToInsert)

        if (answersError) throw answersError
      }

      setSubmitted(true)
      toast.success('Form submitted successfully!')
    } catch (error: any) {
      toast.error('Error submitting form: ' + error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const renderQuestion = (question: Question) => {
    const answer = answers[question.id]

    switch (question.type) {
      case 'short_text':
      case 'email':
        return (
          <Input
            type={question.type === 'email' ? 'email' : 'text'}
            value={answer as string || ''}
            onChange={(e) => updateAnswer(question.id, e.target.value)}
            placeholder={question.options.placeholder || 'Enter your answer...'}
            maxLength={question.options.maxLength}
            className="text-lg"
          />
        )

      case 'long_text':
        return (
          <Textarea
            value={answer as string || ''}
            onChange={(e) => updateAnswer(question.id, e.target.value)}
            placeholder={question.options.placeholder || 'Enter your answer...'}
            rows={question.options.rows || 4}
            maxLength={question.options.maxLength}
            className="text-lg"
          />
        )

      case 'number':
        return (
          <Input
            type="number"
            value={answer as string || ''}
            onChange={(e) => updateAnswer(question.id, e.target.value)}
            placeholder={question.options.placeholder || 'Enter a number...'}
            min={question.options.min}
            max={question.options.max}
            step={question.options.step}
            className="text-lg"
          />
        )

      case 'date':
        return (
          <Input
            type="date"
            value={answer as string || ''}
            onChange={(e) => updateAnswer(question.id, e.target.value)}
            className="text-lg"
          />
        )

      case 'single_choice':
        return (
          <RadioGroup
            value={answer as string || ''}
            onValueChange={(value) => updateAnswer(question.id, value)}
          >
            {question.options.choices?.map((choice: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={choice} id={`${question.id}-${index}`} />
                <Label htmlFor={`${question.id}-${index}`} className="text-lg">
                  {choice}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )

      case 'multiple_choice':
        return (
          <div className="space-y-3">
            {question.options.choices?.map((choice: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <Checkbox
                  id={`${question.id}-${index}`}
                  checked={(answer as string[] || []).includes(choice)}
                  onCheckedChange={(checked) => {
                    const currentAnswers = answer as string[] || []
                    if (checked) {
                      updateAnswer(question.id, [...currentAnswers, choice])
                    } else {
                      updateAnswer(question.id, currentAnswers.filter(a => a !== choice))
                    }
                  }}
                />
                <Label htmlFor={`${question.id}-${index}`} className="text-lg">
                  {choice}
                </Label>
              </div>
            ))}
          </div>
        )

      case 'rating':
        const scale = question.options.scale || 5
        const currentRating = parseInt(answer as string) || 0
        
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              {Array.from({ length: scale }, (_, i) => i + 1).map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => updateAnswer(question.id, rating.toString())}
                  className={`p-2 ${currentRating >= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  <Star className="h-8 w-8 fill-current" />
                </button>
              ))}
            </div>
            {question.options.labels && (
              <div className="flex justify-between text-sm text-gray-600">
                <span>{question.options.labels.left}</span>
                <span>{question.options.labels.right}</span>
              </div>
            )}
          </div>
        )

      case 'yes_no':
        return (
          <RadioGroup
            value={answer as string || ''}
            onValueChange={(value) => updateAnswer(question.id, value)}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id={`${question.id}-yes`} />
              <Label htmlFor={`${question.id}-yes`} className="text-lg">
                {question.options.yesLabel || 'Yes'}
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id={`${question.id}-no`} />
              <Label htmlFor={`${question.id}-no`} className="text-lg">
                {question.options.noLabel || 'No'}
              </Label>
            </div>
          </RadioGroup>
        )

      default:
        return <div>Question type not supported</div>
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="text-center py-12">
            <div className="text-6xl mb-6">✅</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {form.settings?.thankYouScreen?.title || 'Thank you!'}
            </h1>
            <p className="text-lg text-gray-600">
              {form.settings?.thankYouScreen?.message || 'Your response has been recorded.'}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (currentQuestionIndex === -1) {
    // Welcome screen
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="text-center py-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-6">
              {form.settings?.welcomeScreen?.title || form.title}
            </h1>
            {(form.settings?.welcomeScreen?.description || form.description) && (
              <p className="text-lg text-gray-600 mb-8">
                {form.settings?.welcomeScreen?.description || form.description}
              </p>
            )}
            <Button onClick={nextQuestion} size="lg">
              Start
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>
          <CardTitle className="text-2xl">
            {currentQuestion?.content}
            {currentQuestion?.is_required && <span className="text-red-500 ml-1">*</span>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentQuestion && renderQuestion(currentQuestion)}
          
          <div className="flex items-center justify-between pt-6">
            <Button
              variant="outline"
              onClick={previousQuestion}
              disabled={currentQuestionIndex <= 0}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
            
            {isLastQuestion ? (
              <Button
                onClick={submitForm}
                disabled={!canProceed || submitting}
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </Button>
            ) : (
              <Button
                onClick={nextQuestion}
                disabled={!canProceed}
              >
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

