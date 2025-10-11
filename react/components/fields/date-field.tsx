import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import type React from 'react'
import { useFormContext } from 'react-hook-form'
import type { Field } from '../../core'
import { useSmartForm } from '../context'
import { TemplateModeWrapper } from './template-mode-wrapper'

interface DateFieldProps {
  field: Field & {
    includeTime?: boolean
  }
  path: string
}

const DateField: React.FC<DateFieldProps> = ({ field, path }) => {
  const { isFieldEnabled, isFieldRequired } = useSmartForm()
  const { control } = useFormContext()

  const disabled = !isFieldEnabled(field)
  const required = isFieldRequired(field)
  const includeTime = true

  const parseDateTime = (value: string | undefined) => {
    if (!value) return { date: undefined, time: '00:00' }

    try {
      if (includeTime) {
        const dateObj = new Date(value)
        if (isNaN(dateObj.getTime())) {
          return { date: undefined, time: '00:00' }
        }
        const hours = dateObj.getHours().toString().padStart(2, '0')
        const minutes = dateObj.getMinutes().toString().padStart(2, '0')
        return {
          date: dateObj,
          time: `${hours}:${minutes}`
        }
      } else {
        const dateObj = new Date(value + 'T00:00:00')
        if (isNaN(dateObj.getTime())) {
          return { date: undefined, time: '00:00' }
        }
        return {
          date: dateObj,
          time: '00:00'
        }
      }
    } catch (error) {
      console.error('Error parsing date:', error)
      return { date: undefined, time: '00:00' }
    }
  }

  const formatDateTime = (date: Date | undefined, time: string) => {
    if (!date) return undefined

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    if (includeTime && time) {
      const [hours = '0', minutes = '0'] = time.split(':')
      const dateTime = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        parseInt(hours, 10) || 0,
        parseInt(minutes, 10) || 0
      )
      return dateTime.toISOString()
    } else {
      return `${year}-${month}-${day}`
    }
  }

  const formatDisplay = (value: string | undefined) => {
    if (!value) return null

    try {
      if (includeTime) {
        const date = new Date(value)
        if (isNaN(date.getTime())) return null
        return format(date, 'PPP HH:mm')
      } else {
        const date = new Date(value + 'T00:00:00')
        if (isNaN(date.getTime())) return null
        return format(date, 'PPP')
      }
    } catch (error) {
      console.error('Error formatting date:', error)
      return null
    }
  }

  return (
    <FormField
      control={control}
      name={path}
      render={({ field: formField }) => {
        const { date, time } = parseDateTime(formField.value)

        return (
          <FormItem className="flex flex-col">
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
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-between text-left font-normal',
                        !formField.value && 'text-muted-foreground',
                      )}
                      disabled={disabled}
                    >
                      {formField.value ? (
                        <span>{formatDisplay(formField.value)}</span>
                      ) : (
                        <span>{field.placeholder || `Select a ${includeTime ? 'date and time' : 'date'}`}</span>
                      )}
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4 opacity-50" />
                      </div>
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="flex flex-col">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(newDate) => {
                        const formatted = formatDateTime(newDate, time)
                        formField.onChange(formatted)
                      }}
                      disabled={disabled}
                      initialFocus
                    />
                    {includeTime && (
                      <div className="flex items-center gap-3 px-3 py-1 border-t justify-left">
                        <div className="text-sm font-medium ">Time</div>
                        <Input
                          type="time"
                          value={time}
                          onChange={(e) => {
                            const formatted = formatDateTime(date, e.target.value)
                            formField.onChange(formatted)
                          }}
                          disabled={disabled || !date}
                          className="flex-1"
                        />
                      </div>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </TemplateModeWrapper>
            {field.helpText && (
              <FormDescription>{field.helpText}</FormDescription>
            )}
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}

export default DateField