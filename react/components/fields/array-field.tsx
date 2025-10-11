import { Button } from '@/components/ui/button'
import {
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Plus, Trash2 } from 'lucide-react'
import type React from 'react'
import { useEffect, useRef } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import type { Field } from '../../core'
import { useSmartForm } from '../context'
import { FormField as SmartFormField } from '../form-field'
import { TemplateModeWrapper } from './template-mode-wrapper'

interface ArrayFieldProps {
  field: Field
  parentPath?: string
}

const getStorageKey = (fieldPath: string) => `wakflo_array_${fieldPath}`

const saveToStorage = (fieldPath: string, value: any[]) => {
  try {
    sessionStorage.setItem(getStorageKey(fieldPath), JSON.stringify(value))
  } catch (e) {
    console.error('Failed to save array to storage:', e)
  }
}


const loadFromStorage = (fieldPath: string): any[] | null => {
  try {
    const stored = sessionStorage.getItem(getStorageKey(fieldPath))
    if (!stored) return null

    const parsed = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      console.error('Stored value is not an array:', parsed)
      return null
    }

    return parsed
  } catch (e) {
    console.error('Failed to load array from storage:', e)
    return null
  }
}

const ArrayField: React.FC<ArrayFieldProps> = ({ field, parentPath = '' }) => {
  const { isFieldEnabled } = useSmartForm()
  const { control, getValues, setValue } = useFormContext()
  const fieldPath = parentPath ? `${parentPath}.${field.id}` : field.id
  const disabled = !isFieldEnabled(field)
  const hasInitialized = useRef(false)

  // Use react-hook-form's useFieldArray to manage the array
  const {
    fields: arrayFields,
    append,
    remove,
    replace,
  } = useFieldArray({
    control,
    name: fieldPath,
  })

  useEffect(() => {
    if (!hasInitialized.current) {
      const storedValue = loadFromStorage(fieldPath)
      const currentFormValue = getValues(fieldPath)

      let valueToUse: any[] = []

      if (storedValue && storedValue.length > 0) {
        valueToUse = storedValue
      } else if (Array.isArray(currentFormValue) && currentFormValue.length > 0) {
        valueToUse = currentFormValue
      } else if (field.defaultValue && Array.isArray(field.defaultValue)) {
        valueToUse = field.defaultValue
      }

      setValue(fieldPath, valueToUse)

      if (valueToUse.length > 0) {
        replace(valueToUse)
      }

      saveToStorage(fieldPath, valueToUse)

      hasInitialized.current = true
    }
  }, [])

  useEffect(() => {
    const currentValue = getValues(fieldPath)
    if (Array.isArray(currentValue) && hasInitialized.current) {
      saveToStorage(fieldPath, currentValue)
    }
  }, [arrayFields.length, fieldPath])

  const templateField =
    field.nested && field.nested.length > 0 ? field.nested[0] : null

  if (!templateField) {
    return (
      <div className="rounded border border-red-300 bg-red-50 p-4">
        <p className="text-red-500">
          Error: Array field {field.id} has no template defined
        </p>
      </div>
    )
  }

  // Function to add a new item
  const handleAddItem = () => {
    const defaultValue = getDefaultValueForField(templateField)
    append(defaultValue)

    setTimeout(() => {
      const newValue = getValues(fieldPath)
      saveToStorage(fieldPath, newValue)
    }, 0)
  }

  const handleRemoveItem = (index: number) => {
    remove(index)

    setTimeout(() => {
      const newValue = getValues(fieldPath)
      saveToStorage(fieldPath, newValue)
    }, 0)
  }

  return (
    <FormField
      control={control}
      name={fieldPath}
      render={({ field: formField }) => {
        const fieldValue = Array.isArray(formField.value) ? formField.value : []

        return (
          <FormItem className="space-y-4 rounded-md border p-4">
            <div className="flex items-center justify-between">
              <FormLabel className="text-pyro-text-primary">
                {field.label}
                <span className="ml-2 text-xs text-gray-500">
                  ({arrayFields.length} items)
                </span>
              </FormLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddItem}
                disabled={disabled}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </div>
            <TemplateModeWrapper
              value={fieldValue}
              onChange={(newValue) => {
                if (Array.isArray(newValue)) {
                  formField.onChange(newValue)
                  saveToStorage(fieldPath, newValue)
                }
              }}
              onBlur={formField.onBlur}
              path={fieldPath}
              disabled={disabled}
              useEndContent={false}
            >
              {arrayFields.length > 0 ? (
                <div className="space-y-4">
                  {arrayFields.map((item, index) => (
                    <div key={item.id} className="relative rounded-md border p-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                        disabled={disabled}
                        className="absolute top-2 right-2"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>

                      {templateField.type === 'group' ||
                        templateField.type === 'object' ? (
                        <div className="space-y-3 pt-4">
                          {templateField.nested?.map(nestedField => (
                            <SmartFormField
                              key={nestedField.id}
                              field={nestedField}
                              parentPath={`${fieldPath}.${index}`}
                            />
                          ))}
                        </div>
                      ) : (
                        <SmartFormField
                          field={{
                            ...templateField,
                            id: `${index}`,
                          }}
                          parentPath={fieldPath}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-dashed p-4 text-center text-gray-500">
                  No items. Click &quot;Add Item&quot; to add the first one.
                </div>
              )}
            </TemplateModeWrapper>
          </FormItem>
        )
      }}
    />
  )
}

// Helper function to create default values based on field type
const getDefaultValueForField = (field: Field): any => {
  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'email':
    case 'password':
      return field.defaultValue || ''

    case 'number':
      return field.defaultValue || 0

    case 'checkbox':
      return field.defaultValue || false

    case 'date':
    case 'time':
    case 'datetime':
      return field.defaultValue || ''

    case 'select':
      return field.defaultValue || ''

    case 'multiselect':
      return field.defaultValue || []

    case 'group':
    case 'object': {
      if (field.nested && field.nested.length > 0) {
        return field.nested.reduce(
          (obj, nestedField) => {
            obj[nestedField.id] = getDefaultValueForField(nestedField)
            return obj
          },
          {} as Record<string, any>,
        )
      }
      return {}
    }

    case 'array':
      return field.defaultValue || []

    default:
      return field.defaultValue || null
  }
}

export default ArrayField