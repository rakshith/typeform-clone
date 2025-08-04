import { 
  Type, 
  AlignLeft, 
  CheckSquare, 
  Circle, 
  Star, 
  Mail, 
  Hash, 
  Calendar, 
  HelpCircle,
  Upload
} from 'lucide-react'
import { QuestionType } from '@/types/form'

export interface QuestionTypeConfig {
  type: QuestionType
  label: string
  icon: React.ComponentType<any>
  description: string
  defaultOptions: Record<string, any>
}

export const questionTypes: QuestionTypeConfig[] = [
  {
    type: 'short_text',
    label: 'Short Text',
    icon: Type,
    description: 'Single line text input',
    defaultOptions: {
      placeholder: 'Enter your answer...',
      maxLength: 255
    }
  },
  {
    type: 'long_text',
    label: 'Long Text',
    icon: AlignLeft,
    description: 'Multi-line text area',
    defaultOptions: {
      placeholder: 'Enter your answer...',
      maxLength: 1000,
      rows: 4
    }
  },
  {
    type: 'multiple_choice',
    label: 'Multiple Choice',
    icon: CheckSquare,
    description: 'Select multiple options',
    defaultOptions: {
      choices: ['Option 1', 'Option 2', 'Option 3'],
      allowOther: false
    }
  },
  {
    type: 'single_choice',
    label: 'Single Choice',
    icon: Circle,
    description: 'Select one option',
    defaultOptions: {
      choices: ['Option 1', 'Option 2', 'Option 3'],
      allowOther: false
    }
  },
  {
    type: 'rating',
    label: 'Rating',
    icon: Star,
    description: 'Star or number rating',
    defaultOptions: {
      scale: 5,
      type: 'stars', // 'stars' or 'numbers'
      labels: {
        left: 'Poor',
        right: 'Excellent'
      }
    }
  },
  {
    type: 'email',
    label: 'Email',
    icon: Mail,
    description: 'Email address input',
    defaultOptions: {
      placeholder: 'Enter your email...'
    }
  },
  {
    type: 'number',
    label: 'Number',
    icon: Hash,
    description: 'Numeric input',
    defaultOptions: {
      placeholder: 'Enter a number...',
      min: null,
      max: null,
      step: 1
    }
  },
  {
    type: 'date',
    label: 'Date',
    icon: Calendar,
    description: 'Date picker',
    defaultOptions: {
      format: 'YYYY-MM-DD'
    }
  },
  {
    type: 'yes_no',
    label: 'Yes/No',
    icon: HelpCircle,
    description: 'Simple yes or no question',
    defaultOptions: {
      yesLabel: 'Yes',
      noLabel: 'No'
    }
  },
  {
    type: 'file_upload',
    label: 'File Upload',
    icon: Upload,
    description: 'File upload input',
    defaultOptions: {
      allowedTypes: ['image/*', '.pdf', '.doc', '.docx'],
      maxSize: 10, // MB
      multiple: false
    }
  }
]

export function getQuestionTypeConfig(type: QuestionType): QuestionTypeConfig | undefined {
  return questionTypes.find(qt => qt.type === type)
}

