import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type React from 'react'
import { useMemo, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import ReactMarkdown from 'react-markdown'
import type { Field } from '../../core'
import { useSmartForm } from '../context'
import { cn } from '../utils'
import { TemplateModeWrapper } from './template-mode-wrapper'

interface TextFieldProps {
  field: Field
  path: string
}

const TextField: React.FC<TextFieldProps> = ({ field, path }) => {
  const { isFieldEnabled, isFieldRequired, isInDialog } = useSmartForm()
  const { control } = useFormContext()
  const [isExpanded, setIsExpanded] = useState(false)

  const disabled = !isFieldEnabled(field)
  const required = isFieldRequired(field)

  const markdownComponents = {
    p: ({ children }: any) => (
      <p className="mb-2 text-gray-600 text-sm leading-relaxed">{children}</p>
    ),
    strong: ({ children }: any) => (
      <strong className="font-semibold text-gray-800">{children}</strong>
    ),
    code: ({ children }: any) => (
      <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-gray-800 text-sm dark:bg-gray-800 dark:text-gray-200">
        {children}
      </code>
    ),
    ol: ({ children }: any) => (
      <ol className="mb-2 ml-4 list-inside list-decimal space-y-1">
        {children}
      </ol>
    ),
    ul: ({ children }: any) => (
      <ul className="mb-2 ml-4 list-inside list-disc space-y-1">{children}</ul>
    ),
    li: ({ children }: any) => (
      <li className="text-gray-600 text-sm">{children}</li>
    ),
    h1: ({ children }: any) => (
      <h1 className="mb-2 font-bold text-gray-800 text-lg">{children}</h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="mb-2 font-semibold text-gray-800 text-md">{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="mb-1 font-semibold text-gray-800 text-sm">{children}</h3>
    ),
  }

  const { truncatedText, fullText, shouldShowReadMore } = useMemo(() => {
    if (!field.helpText || !isInDialog) {
      return {
        truncatedText: field.helpText || '',
        fullText: field.helpText || '',
        shouldShowReadMore: false,
      }
    }

    const lines = field.helpText.split('\n').filter(line => line.trim() !== '')
    const firstLine = lines[0] || ''
    const hasMultipleLines = lines.length > 1

    const isFirstLineLong = firstLine.length > 10

    return {
      truncatedText: isFirstLineLong
        ? firstLine.substring(0, 100) + '...'
        : firstLine,
      fullText: field.helpText,
      shouldShowReadMore: hasMultipleLines || isFirstLineLong,
    }
  }, [field.helpText, isInDialog])

  const textToShow =
    isInDialog && shouldShowReadMore && !isExpanded ? truncatedText : fullText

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
              <Input
                placeholder={field.placeholder}
                {...formField}
                disabled={disabled}
                type={field.type === 'password' ? 'password' : 'text'}
              />
            </FormControl>
          </TemplateModeWrapper>

          {field.helpText && (
            <FormDescription>
              <div className="mt-2 prose prose-sm">
                <ReactMarkdown
                  components={markdownComponents}
                  // className="prose prose-sm max-w-none"
                >
                  {textToShow}
                </ReactMarkdown>

                {isInDialog && shouldShowReadMore && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="h-auto p-0 font-normal text-[#6941c6] text-xs hover:bg-transparent hover:text-[#6941c6]"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="mr-1 h-4 w-4" />
                        Read less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="mr-1 h-4 w-4" />
                        Read more
                      </>
                    )}
                  </Button>
                )}
              </div>
            </FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default TextField
