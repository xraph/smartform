import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import type React from 'react'
import { useFormContext } from 'react-hook-form'
import type { Field } from '../../core/index'
import { useSmartForm } from '../context'
import { cn } from '../utils'
import { TemplateModeWrapper } from './template-mode-wrapper'

interface TextareaFieldProps {
  field: Field
  path: string
}

const TextareaField: React.FC<TextareaFieldProps> = ({ field, path }) => {
  const { isFieldEnabled, isFieldRequired } = useSmartForm()
  const { control } = useFormContext()

  const disabled = !isFieldEnabled(field)
  const required = isFieldRequired(field)

  return (
    <FormField
      control={control}
      name={path}
      render={({ field: formField }) => (
        <FormItem>
          <FormLabel
            className={cn(
              'text-pyro-text-primary',
              required && 'after:ml-0.5 after:text-red-500 after:content-["*"]',
            )}
          >
            {field.label}
          </FormLabel>
          <TemplateModeWrapper
            value={formField.value}
            onChange={formField.onChange}
            onBlur={formField.onBlur}
            path={path}
            disabled={disabled}
          >
            <FormControl>
              <Textarea placeholder={field.placeholder} {...formField} />
            </FormControl>
          </TemplateModeWrapper>
          {field.helpText && (
            <FormDescription>{field.helpText}</FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default TextareaField
