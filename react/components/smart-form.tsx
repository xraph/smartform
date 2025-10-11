import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import type React from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  type DeepMap,
  type DeepPartial,
  type FieldValues,
  FormProvider,
  useForm,
} from 'react-hook-form'
import { TemplateEngine } from '../template-engine'
import {
  type Field,
  FieldType,
  type FormSchema,
  FormType,
  type ValidationResult,
  type ValidationType,
} from '../core'
import {
  buildValidationSchema,
  evaluateCondition,
  getValueByPath,
  isEmpty,
} from '../core'
import { useLogger } from '../logger'
import { ComponentRegistry } from './components-registry'
import { SmartFormContext, type SmartFormContextType } from './context'
import { FormField } from './form-field'

const emailRegex = /^[^@]+@[^@]+\.[^@]+$/

export interface FieldError {
  fieldId: string
  message: string
  ruleType: ValidationType
}

type RhfDirtyFields<T extends FieldValues = FieldValues> = DeepMap<
  DeepPartial<T>,
  true
>

export type OnChangePayload = {
  values: Record<string, any>
  valid: boolean
  changedField?: string
  isDirty: boolean
  dirtyFields: RhfDirtyFields<Record<string, any>>
  isSubmitted: boolean
}

/**
 * Extracts default values from schema fields
 */
const extractSchemaDefaults = (fields: Field[]): Record<string, any> => {
  const defaults: Record<string, any> = {}

  const processField = (field: Field, parentPath = '') => {
    const fieldPath = parentPath ? `${parentPath}.${field.id}` : field.id

    // Extract default value if it exists
    if (field.defaultValue !== undefined && field.defaultValue !== null) {
      // Handle nested path (e.g., "address.street")
      const pathParts = fieldPath.split('.')
      let current = defaults

      for (let i = 0; i < pathParts.length - 1; i++) {
        if (
          !(pathParts[i] in current) ||
          typeof current[pathParts[i]] !== 'object'
        ) {
          current[pathParts[i]] = {}
        }
        current = current[pathParts[i]]
      }

      current[pathParts[pathParts.length - 1]] = field.defaultValue
    }

    // Process nested fields recursively
    if (field.nested?.length) {
      for (const nestedField of field.nested) {
        if (field.type === FieldType.Group || field.type === FieldType.Object) {
          // For groups/objects, nest the path
          processField(nestedField, fieldPath)
        }
        // Note: Arrays would need special handling if you want to set default items
      }
    }
  }

  for (const field of fields) {
    processField(field)
  }

  return defaults
}

interface SmartFormProps {
  schema: FormSchema
  initialValues?: Record<string, any>
  onSubmit?: (values: Record<string, any>, valid: boolean) => void
  onChange?: (payload: OnChangePayload) => void
  components?: Record<string, React.ComponentType<any>>
  dynamicOptionsFetcher?: (
    fieldId: string,
    params: Record<string, any>,
  ) => Promise<any[]>
  showSubmitButton?: boolean
  submitButtonText?: string
  validateOnChange?: boolean
  validateAllFieldsOnChange?: boolean
  validateOnMount?: boolean
  variables?: Record<string, any>
  debug?: boolean
  debugPosition?: 'right' | 'left'
}

export const SmartForm: React.FC<SmartFormProps> = ({
  schema,
  initialValues: initialValuesProp = {},
  onSubmit,
  onChange,
  components = {},
  dynamicOptionsFetcher,
  showSubmitButton = false,
  submitButtonText = 'Submit',
  validateOnChange = false,
  validateAllFieldsOnChange = false,
  validateOnMount = false,
  variables: variablesProp = {},
  debug = false,
  debugPosition = 'right',
}) => {
  const initialValues = useMemo(() => {
    const schemaDefaults = extractSchemaDefaults(schema?.fields || [])
    // initialValuesProp takes precedence over schema defaults
    return { ...schemaDefaults, ...initialValuesProp }
  }, [initialValuesProp, schema?.fields])

  const variables = useMemo(() => {
    return variablesProp ?? {}
  }, [variablesProp])

  const log = useLogger()
  const [localFormStateForDebug, setLocalFormStateForDebug] =
    useState<Record<string, any>>(initialValues)
  const [, setLastChangedField] = useState<string | undefined>(
    undefined,
  )
  const [isDebugCollapsed, setIsDebugCollapsed] = useState<boolean>(true)

  // Track if the form has been initialized to prevent duplicate mount validations
  const isInitialized = useRef(false)
  const hasRunMountValidation = useRef(false)

  useEffect(() => {
    if (!schema || !schema.fields || !Array.isArray(schema.fields)) {
      log.error('SmartForm: Invalid schema provided', schema)
    }
  }, [schema, log])

  const templateEngine = useMemo(() => {
    log.info('SmartForm: Initializing TemplateEngine...')
    const engine = new TemplateEngine()
    engine.getVariableRegistry().registerStandardFunctions()
    if (variables) {
      for (const [key, value] of Object.entries(variables)) {
        engine.getVariableRegistry().registerVariable(key, value)
      }
    }
    return engine
  }, [variables, log])

  // Stable reference for getting current form values
  const getCurrentFormValues = useRef<() => Record<string, any>>(
    () => initialValues,
  )

  const memoizedValidationSchema = useMemo(() => {
    log.info('SmartForm: (Re)building validation schema...')
    return buildValidationSchema(
      schema || { id: 'empty', title: '', type: FormType.Regular, fields: [] },
      templateEngine,
      () => getCurrentFormValues.current(),
    )
  }, [schema, templateEngine, log])

  const methods = useForm<Record<string, any>>({
    resolver: zodResolver(memoizedValidationSchema),
    defaultValues: initialValues,
    mode: validateOnChange || validateAllFieldsOnChange ? 'onChange' : 'onBlur',
  })

  // Update the current values reference whenever methods is available
  useEffect(() => {
    if (methods) {
      getCurrentFormValues.current = () => methods.getValues()
    }
  }, [methods])

  const processDefaultWhenValues = useCallback(
    (data: Record<string, any>): Record<string, any> => {
      const result = JSON.parse(JSON.stringify(data))
      const processField = (field: Field, parentPath = '') => {
        const fieldPath = parentPath ? `${parentPath}.${field.id}` : field.id
        if (field.defaultWhen?.length) {
          for (const defaultWhen of field.defaultWhen) {
            if (evaluateCondition(defaultWhen.condition, result)) {
              let defaultValue = defaultWhen.value
              if (
                typeof defaultValue === 'string' &&
                defaultValue.includes('${')
              ) {
                try {
                  defaultValue = templateEngine.evaluateExpression(
                    defaultValue,
                    result,
                  )
                } catch (error) {
                  log.error(
                    `Error evaluating defaultWhen expr for ${fieldPath}: ${defaultValue}`,
                    error,
                  )
                }
              }
              const existingValue = getValueByPath(result, fieldPath)
              if (
                existingValue === undefined ||
                existingValue === null ||
                existingValue === ''
              ) {
                let current = result
                const parts = fieldPath.split('.')
                parts.forEach((part, index) => {
                  if (index === parts.length - 1) {
                    current[part] = defaultValue
                  } else {
                    if (!current[part] || typeof current[part] !== 'object') {
                      current[part] = {}
                    }
                    current = current[part]
                  }
                })
              }
              break
            }
          }
        }
        if (field.nested?.length) {
          for (const nestedField of field.nested) {
            processField(nestedField, fieldPath)
          }
        }
      }
      for (const field of schema?.fields ?? []) {
        processField(field)
      }
      return result
    },
    [schema, templateEngine, log],
  )

  const evaluateTemplateExpression = useCallback(
    (expression: string, context?: Record<string, any>) =>
      templateEngine.evaluateExpression(
        expression,
        context || methods.getValues(),
      ),
    [templateEngine, methods],
  )

  const componentRegistry = useMemo(() => {
    const registry = new ComponentRegistry()
    for (const [type, component] of Object.entries(components)) {
      registry.register(type, component)
    }
    return registry
  }, [components])

  const filterVisibleErrors = useCallback(
    (
      errors: Record<string, any>,
      formState: Record<string, any>,
    ): Record<string, any> => {
      if (!schema?.fields) return errors

      const visibleErrors: Record<string, any> = {}

      const checkFieldVisibility = (field: Field): boolean => {
        const visibilityCondition = field.visible || (field as any).visibleWhen

        if (!visibilityCondition) return true

        try {
          return evaluateCondition(visibilityCondition, formState)
        } catch (e) {
          log.error(
            `Error evaluating visibility condition for field ${field.id}:`,
            e,
          )
          return true
        }
      }

      const processField = (field: Field, parentPath = ''): void => {
        const fieldPath = parentPath ? `${parentPath}.${field.id}` : field.id

        if (checkFieldVisibility(field) && errors[fieldPath]) {
          visibleErrors[fieldPath] = errors[fieldPath]
        }

        if (field.nested?.length) {
          if (
            field.type === FieldType.Group ||
            field.type === FieldType.Object
          ) {
            field.nested.forEach(nestedField =>
              processField(nestedField, fieldPath),
            )
          } else if (
            field.type === FieldType.Array &&
            field.nested[0] &&
            checkFieldVisibility(field)
          ) {
            Object.keys(errors).forEach(errorPath => {
              if (errorPath.startsWith(`${fieldPath}.`)) {
                visibleErrors[errorPath] = errors[errorPath]
              }
            })
          }
        }
      }

      schema.fields.forEach(field => processField(field))
      return visibleErrors
    },
    [schema, log],
  )

  const invokeOnChangeProp = useCallback(
    (
      changedData: Record<string, any>,
      fieldName?: string,
      isMountEvent = false,
    ) => {
      if (onChange && methods) {
        const {
          errors: rawErrors,
          isDirty,
          dirtyFields,
          isSubmitted,
        } = methods.formState

        const visibleErrors = filterVisibleErrors(rawErrors, changedData)
        const isValid = Object.keys(visibleErrors).length === 0

        // Additional manual validation check for required fields on mount
        if (isMountEvent && isValid && schema?.fields) {
          const manualErrors: string[] = []

          const checkRequiredFields = (fields: Field[], parentPath = '') => {
            for (const field of fields) {
              const fieldPath = parentPath
                ? `${parentPath}.${field.id}`
                : field.id
              const value = getValueByPath(changedData, fieldPath)

              // Check if field should be visible
              if (
                field.visible &&
                !evaluateCondition(field.visible, changedData)
              ) {
                continue
              }

              // Check required fields
              if (field.required) {
                const isEmpty =
                  value === null ||
                  value === undefined ||
                  (typeof value === 'string' && value.trim() === '') ||
                  (Array.isArray(value) && value.length === 0)

                if (isEmpty) {
                  manualErrors.push(`${field.label || field.id} is required`)
                  log.warn(`Required field validation failed: ${fieldPath}`, {
                    value,
                  })
                }
              }

              // Check conditionally required fields
              if (
                field.requiredIf &&
                evaluateCondition(field.requiredIf, changedData)
              ) {
                const isEmpty =
                  value === null ||
                  value === undefined ||
                  (typeof value === 'string' && value.trim() === '') ||
                  (Array.isArray(value) && value.length === 0)

                if (isEmpty) {
                  manualErrors.push(
                    `${field.label || field.id} is conditionally required`,
                  )
                  log.warn(
                    `Conditionally required field validation failed: ${fieldPath}`,
                    { value },
                  )
                }
              }

              // Check nested fields
              if (
                field.nested?.length &&
                (field.type === FieldType.Group ||
                  field.type === FieldType.Object)
              ) {
                checkRequiredFields(field.nested, fieldPath)
              }
            }
          }

          checkRequiredFields(schema.fields)

          if (manualErrors.length > 0) {
            log.warn(
              'Manual validation found errors that RHF missed:',
              manualErrors,
            )
            onChange({
              values: changedData,
              valid: false,
              changedField: fieldName,
              isDirty,
              dirtyFields: dirtyFields as RhfDirtyFields<Record<string, any>>,
              isSubmitted,
            })
            return
          }
        }

        onChange({
          values: changedData,
          valid: isValid,
          changedField: isMountEvent ? undefined : fieldName,
          isDirty,
          dirtyFields: dirtyFields as RhfDirtyFields<Record<string, any>>,
          isSubmitted,
        })
      }
    },
    [onChange, methods, filterVisibleErrors, schema, log],
  )

  // Handle mount validation separately and more reliably
  const handleMountValidation = useCallback(async () => {
    if (validateOnMount && methods && !hasRunMountValidation.current) {
      hasRunMountValidation.current = true
      log.info('SmartForm: Running mount validation...')

      try {
        // Process default values first
        const currentValues = methods.getValues()
        const processedValues = processDefaultWhenValues(currentValues)

        log.info('SmartForm: Mount validation values:', {
          currentValues,
          processedValues,
          schema: schema?.fields?.map(f => ({
            id: f.id,
            required: f.required,
            type: f.type,
          })),
        })

        // Update form values if defaults changed anything
        let valuesChanged = false
        for (const key in processedValues) {
          if (
            JSON.stringify(processedValues[key]) !==
            JSON.stringify(currentValues[key])
          ) {
            methods.setValue(key, processedValues[key], { shouldDirty: false })
            valuesChanged = true
          }
        }

        // Get final values after any default processing
        const finalValues = valuesChanged
          ? methods.getValues()
          : processedValues

        // Trigger validation and get detailed results
        const isValid = await methods.trigger()
        const { errors: rawErrors } = methods.formState
        const visibleErrors = filterVisibleErrors(rawErrors, finalValues)

        log.info('SmartForm: Mount validation results:', {
          isValid,
          rawErrors,
          visibleErrors,
          finalValues,
        })

        // Invoke onChange with validation results - use manual calculation instead of relying on RHF
        const manualIsValid = Object.keys(visibleErrors).length === 0

        log.info('SmartForm: Manual validation check:', {
          manualIsValid,
          visibleErrorCount: Object.keys(visibleErrors).length,
        })

        // Invoke onChange with validation results
        invokeOnChangeProp(finalValues, undefined, true)

        log.info(
          'SmartForm: Mount validation completed, RHF valid:',
          isValid,
          'Manual valid:',
          manualIsValid,
        )
      } catch (error) {
        log.error('SmartForm: Error during mount validation:', error)
        // Still invoke onChange even if validation failed
        invokeOnChangeProp(methods.getValues(), undefined, true)
      }
    }
  }, [
    validateOnMount,
    methods,
    processDefaultWhenValues,
    invokeOnChangeProp,
    log,
    filterVisibleErrors,
    schema,
  ])

  // Initialize form with proper values and run mount validation
  useEffect(() => {
    if (schema?.fields && methods && !isInitialized.current) {
      isInitialized.current = true
      log.info('SmartForm: Initializing form...')

      const processedValues = processDefaultWhenValues(initialValues)
      const currentValues = methods.getValues()

      // Only reset if values are actually different
      const needsReset =
        JSON.stringify(currentValues) !== JSON.stringify(processedValues)

      if (needsReset) {
        log.info('SmartForm: Resetting form with processed initial values')
        methods.reset(processedValues)
      }

      setLocalFormStateForDebug(processedValues)

      // Run mount validation after a brief delay to ensure form is fully initialized
      setTimeout(() => {
        handleMountValidation()
      }, 0)
    }
  }, [
    schema?.fields,
    methods,
    initialValues,
    processDefaultWhenValues,
    handleMountValidation,
    log,
  ])

  // Watch for form changes (but not initial mount)
  useEffect(() => {
    if (!methods || !isInitialized.current) return

    const subscription = methods.watch((values, { name, type }) => {
      const currentValues = values as Record<string, any>
      setLocalFormStateForDebug(currentValues)

      // Only handle actual field changes, not the initial subscription fire
      if (type === 'change' && name) {
        setLastChangedField(name)

        // Process default values
        const valuesAfterDefaults = processDefaultWhenValues(currentValues)
        let defaultsCausedChange = false

        // Apply any default value changes
        for (const key in valuesAfterDefaults) {
          if (
            JSON.stringify(valuesAfterDefaults[key]) !==
            JSON.stringify(currentValues[key])
          ) {
            methods.setValue(key, valuesAfterDefaults[key], {
              shouldValidate: validateOnChange || validateAllFieldsOnChange,
              shouldDirty: true,
              shouldTouch: true,
            })
            defaultsCausedChange = true
          }
        }

        const finalValues = defaultsCausedChange
          ? methods.getValues()
          : valuesAfterDefaults

        // Handle validation
        if (validateAllFieldsOnChange) {
          methods.trigger().then(() => {
            invokeOnChangeProp(methods.getValues(), name)
          })
        } else {
          invokeOnChangeProp(finalValues, name)
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [
    methods,
    processDefaultWhenValues,
    validateOnChange,
    validateAllFieldsOnChange,
    invokeOnChangeProp,
  ])

  const getDynamicOptions = useCallback(
    async (
      fieldId: string,
      dependentValues: Record<string, any>,
    ): Promise<any[]> => {
      if (!dynamicOptionsFetcher) return []
      try {
        return await dynamicOptionsFetcher(fieldId, dependentValues)
      } catch (error) {
        log.error(`Error fetching dynamic options for ${fieldId}:`, error)
        return []
      }
    },
    [dynamicOptionsFetcher, log],
  )

  const isFieldVisible = useCallback(
    (field: Field) => {
      if (!field.visible || !methods) return true
      return evaluateCondition(field.visible, methods.getValues())
    },
    [methods],
  )

  const isFieldEnabled = useCallback(
    (field: Field) => {
      if (!field.enabled || !methods) return true
      return evaluateCondition(field.enabled, methods.getValues())
    },
    [methods],
  )

  const isFieldRequired = useCallback(
    (field: Field) => {
      if (field.required) return true
      if (!field.requiredIf || !methods) return false
      return evaluateCondition(field.requiredIf, methods.getValues())
    },
    [methods],
  )

  const validateField = useCallback(
    (fieldId: string, value: any): ValidationResult => {
      const findFieldRecursive = (
        fields: Field[],
        id: string,
      ): Field | null => {
        for (const f of fields) {
          if (f.id === id) return f
          if (f.nested?.length) {
            const nested = findFieldRecursive(f.nested, id)
            if (nested) return nested
          }
        }
        return null
      }

      if (!schema?.fields) return { valid: true, errors: [] }
      const field = findFieldRecursive(schema.fields, fieldId)
      if (!field) return { valid: true, errors: [] }

      const errors: FieldError[] = []
      if (field.validationRules) {
        for (const rule of field.validationRules) {
          let isValid = true
          switch (rule.type) {
            case 'required':
              isValid = !isEmpty(value)
              break
            case 'minLength':
              if (
                typeof value === 'string' &&
                typeof rule.parameters === 'number'
              )
                isValid = value.length >= rule.parameters
              break
            case 'maxLength':
              if (
                typeof value === 'string' &&
                typeof rule.parameters === 'number'
              )
                isValid = value.length <= rule.parameters
              break
            case 'pattern':
              if (
                typeof value === 'string' &&
                typeof rule.parameters === 'string'
              ) {
                try {
                  isValid = new RegExp(rule.parameters).test(value)
                } catch (e) {
                  isValid = false
                }
              }
              break
            case 'min':
              if (
                typeof value === 'number' &&
                typeof rule.parameters === 'number'
              )
                isValid = value >= rule.parameters
              break
            case 'max':
              if (
                typeof value === 'number' &&
                typeof rule.parameters === 'number'
              )
                isValid = value <= rule.parameters
              break
            case 'email':
              if (typeof value === 'string') isValid = emailRegex.test(value)
              break
            default:
              isValid = true
          }
          if (!isValid) {
            errors.push({
              fieldId,
              message: rule.message!,
              ruleType: rule.type as ValidationType,
            })
          }
        }
      }
      return { valid: errors.length === 0, errors }
    },
    [schema],
  )

  const contextValue: SmartFormContextType = useMemo(
    () => ({
      schema,
      formState: methods?.getValues() || initialValues,
      templateEngine,
      componentRegistry,
      getDynamicOptions,
      isFieldVisible,
      isFieldEnabled,
      isFieldRequired,
      validateField,
      evaluateTemplateExpression,
      isInDialog: variables?.isInDialog || false,
    }),
    [
      schema,
      methods,
      templateEngine,
      componentRegistry,
      getDynamicOptions,
      isFieldVisible,
      isFieldEnabled,
      isFieldRequired,
      validateField,
      evaluateTemplateExpression,
      initialValues,
      variables?.isInDialog,
    ],
  )

  const handleSubmitForm = methods.handleSubmit(
    data => {
      const finalData = processDefaultWhenValues(data)
      setLocalFormStateForDebug(finalData)
      if (onSubmit) {
        onSubmit(finalData, true)
      }
    },
    formErrors => {
      log.error('SmartForm validation errors:', formErrors)
      const currentData = methods.getValues()
      const finalData = processDefaultWhenValues(currentData)
      setLocalFormStateForDebug(finalData)
      if (onSubmit) {
        onSubmit(finalData, false)
      }
    },
  )

  const hasFields = schema?.fields?.length > 0

  // Debug panel styles (keeping existing debug functionality)
  const debugPanelStyles: React.CSSProperties = {
    position: 'fixed',
    top: '0',
    bottom: '0',
    width: '350px',
    [debugPosition]: isDebugCollapsed ? '-320px' : '0',
    transition: 'all 0.3s ease-in-out',
    zIndex: 1001,
    display: 'flex',
    flexDirection: 'column',
  }

  const toggleButtonStyles: React.CSSProperties = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    [debugPosition === 'right' ? 'left' : 'right']: '0',
    width: '30px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    color: 'white',
    cursor: 'pointer',
    borderRadius: debugPosition === 'right' ? '4px 0 0 4px' : '0 4px 4px 0',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  }

  const contentWrapperStyles: React.CSSProperties = {
    marginRight:
      debug && debugPosition === 'right' && !isDebugCollapsed ? '350px' : '0',
    marginLeft:
      debug && debugPosition === 'left' && !isDebugCollapsed ? '350px' : '0',
    transition: 'all 0.3s ease-in-out',
    width: '100%',
  }

  if (!methods) {
    return null
  }

  return (
    <SmartFormContext.Provider value={contextValue}>
      <FormProvider {...methods}>
        <div style={{ position: 'relative', display: 'flex' }}>
          {debug && (
            <div
              style={debugPanelStyles}
              className="overflow-hidden border-gray-300 border-l bg-gray-100 shadow-lg dark:border-gray-700 dark:bg-gray-900"
            >
              <div
                style={toggleButtonStyles}
                onClick={() => setIsDebugCollapsed(!isDebugCollapsed)}
                className="font-bold text-sm"
                role="button"
                tabIndex={0}
                onKeyDown={e =>
                  e.key === 'Enter' && setIsDebugCollapsed(!isDebugCollapsed)
                }
                aria-label={
                  isDebugCollapsed ? 'Open debug panel' : 'Close debug panel'
                }
              >
                {isDebugCollapsed
                  ? debugPosition === 'right'
                    ? '◀'
                    : '▶'
                  : debugPosition === 'right'
                    ? '▶'
                    : '◀'}
              </div>
              <div className="h-full overflow-y-auto p-4">
                <h3 className="sticky top-0 z-10 mb-4 bg-gray-100 py-2 font-bold text-gray-700 text-lg dark:bg-gray-900 dark:text-gray-200">
                  SmartForm Debug
                </h3>
                <div className="mb-4">
                  <h4 className="mb-1 font-medium text-gray-600 dark:text-gray-400">
                    Form State
                  </h4>
                  <div className="rounded bg-white p-2 text-sm dark:bg-gray-800 dark:text-gray-300">
                    <pre>{JSON.stringify(localFormStateForDebug, null, 2)}</pre>
                  </div>
                </div>
                <div className="mb-4">
                  <h4 className="mb-1 font-medium text-gray-600 dark:text-gray-400">
                    Validation Status
                  </h4>
                  <div className="rounded bg-white p-2 text-sm dark:bg-gray-800 dark:text-gray-300">
                    <pre>
                      {JSON.stringify(
                        {
                          isValid: methods.formState.isValid,
                          errors: methods.formState.errors,
                          isDirty: methods.formState.isDirty,
                          isSubmitted: methods.formState.isSubmitted,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div style={contentWrapperStyles}>
            <form onSubmit={handleSubmitForm} className="w-full space-y-4">
              {hasFields &&
                schema.fields
                  .filter(contextValue.isFieldVisible)
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map(field => <FormField key={field.id} field={field} />)}
              {showSubmitButton && onSubmit && (
                <div className="flex justify-end space-x-2 pt-4">
                  <Button
                    type="submit"
                    className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
                  >
                    {submitButtonText}
                  </Button>
                </div>
              )}
            </form>
          </div>
        </div>
      </FormProvider>
    </SmartFormContext.Provider>
  )
}

export default SmartForm
