'use client'

import { useState } from 'react'
import { Question, QuestionType } from '@/types/form'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { questionTypes, getQuestionTypeConfig } from './question-types'
import { Trash2, Plus, GripVertical } from 'lucide-react'

interface QuestionEditorProps {
  question: Question
  onUpdate: (question: Question) => void
  onDelete: () => void
  onDuplicate: () => void
}

export function QuestionEditor({ question, onUpdate, onDelete, onDuplicate }: QuestionEditorProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const questionConfig = getQuestionTypeConfig(question.type)

  const updateQuestion = (updates: Partial<Question>) => {
    onUpdate({ ...question, ...updates })
  }

  const updateOptions = (newOptions: Record<string, any>) => {
    updateQuestion({ options: { ...question.options, ...newOptions } })
  }

  const renderTypeSpecificOptions = () => {
    switch (question.type) {
      case 'multiple_choice':
      case 'single_choice':
        return (
          <div className="space-y-4">
            <Label>Choices</Label>
            {(question.options.choices || []).map((choice: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <Input
                  value={choice}
                  onChange={(e) => {
                    const newChoices = [...(question.options.choices || [])]
                    newChoices[index] = e.target.value
                    updateOptions({ choices: newChoices })
                  }}
                  placeholder={`Option ${index + 1}`}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newChoices = (question.options.choices || []).filter((_: any, i: number) => i !== index)
                    updateOptions({ choices: newChoices })
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              onClick={() => {
                const newChoices = [...(question.options.choices || []), `Option ${(question.options.choices || []).length + 1}`]
                updateOptions({ choices: newChoices })
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Choice
            </Button>
          </div>
        )

      case 'rating':
        return (
          <div className="space-y-4">
            <div>
              <Label>Scale (1 to...)</Label>
              <Select
                value={question.options.scale?.toString() || '5'}
                onValueChange={(value) => updateOptions({ scale: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="7">7</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Left Label</Label>
                <Input
                  value={question.options.labels?.left || ''}
                  onChange={(e) => updateOptions({ 
                    labels: { ...question.options.labels, left: e.target.value }
                  })}
                  placeholder="e.g., Poor"
                />
              </div>
              <div>
                <Label>Right Label</Label>
                <Input
                  value={question.options.labels?.right || ''}
                  onChange={(e) => updateOptions({ 
                    labels: { ...question.options.labels, right: e.target.value }
                  })}
                  placeholder="e.g., Excellent"
                />
              </div>
            </div>
          </div>
        )

      case 'short_text':
      case 'email':
        return (
          <div className="space-y-4">
            <div>
              <Label>Placeholder Text</Label>
              <Input
                value={question.options.placeholder || ''}
                onChange={(e) => updateOptions({ placeholder: e.target.value })}
                placeholder="Enter placeholder text..."
              />
            </div>
            <div>
              <Label>Maximum Length</Label>
              <Input
                type="number"
                value={question.options.maxLength || ''}
                onChange={(e) => updateOptions({ maxLength: parseInt(e.target.value) || null })}
                placeholder="255"
              />
            </div>
          </div>
        )

      case 'long_text':
        return (
          <div className="space-y-4">
            <div>
              <Label>Placeholder Text</Label>
              <Input
                value={question.options.placeholder || ''}
                onChange={(e) => updateOptions({ placeholder: e.target.value })}
                placeholder="Enter placeholder text..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Rows</Label>
                <Input
                  type="number"
                  value={question.options.rows || ''}
                  onChange={(e) => updateOptions({ rows: parseInt(e.target.value) || 4 })}
                  placeholder="4"
                />
              </div>
              <div>
                <Label>Maximum Length</Label>
                <Input
                  type="number"
                  value={question.options.maxLength || ''}
                  onChange={(e) => updateOptions({ maxLength: parseInt(e.target.value) || null })}
                  placeholder="1000"
                />
              </div>
            </div>
          </div>
        )

      case 'number':
        return (
          <div className="space-y-4">
            <div>
              <Label>Placeholder Text</Label>
              <Input
                value={question.options.placeholder || ''}
                onChange={(e) => updateOptions({ placeholder: e.target.value })}
                placeholder="Enter a number..."
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Minimum</Label>
                <Input
                  type="number"
                  value={question.options.min || ''}
                  onChange={(e) => updateOptions({ min: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="No limit"
                />
              </div>
              <div>
                <Label>Maximum</Label>
                <Input
                  type="number"
                  value={question.options.max || ''}
                  onChange={(e) => updateOptions({ max: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="No limit"
                />
              </div>
              <div>
                <Label>Step</Label>
                <Input
                  type="number"
                  value={question.options.step || ''}
                  onChange={(e) => updateOptions({ step: parseInt(e.target.value) || 1 })}
                  placeholder="1"
                />
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-3">
          <div className="cursor-grab">
            <GripVertical className="h-5 w-5 text-gray-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              {questionConfig && <questionConfig.icon className="h-4 w-4 text-gray-600" />}
              <Select
                value={question.type}
                onValueChange={(value: QuestionType) => updateQuestion({ type: value })}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {questionTypes.map((type) => (
                    <SelectItem key={type.type} value={type.type}>
                      <div className="flex items-center space-x-2">
                        <type.icon className="h-4 w-4" />
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Textarea
              value={question.content}
              onChange={(e) => updateQuestion({ content: e.target.value })}
              placeholder="Enter your question..."
              className="text-lg font-medium border-none p-0 resize-none"
              rows={2}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              Settings
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDuplicate}
            >
              Duplicate
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch
                checked={question.is_required}
                onCheckedChange={(checked) => updateQuestion({ is_required: checked })}
              />
              <Label>Required</Label>
            </div>

            {renderTypeSpecificOptions()}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

