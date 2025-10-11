export { default as SmartForm } from './smart-form'
export { FormField } from './form-field'
export { useSmartForm } from './context'
export { ComponentRegistry } from './components-registry'

// Field components
export { default as TextField } from './fields/text-field'
export { default as SelectField } from './fields/select-field'
export { default as CheckboxField } from './fields/checkbox-field'
export { default as DateField } from './fields/date-field'
export { default as ArrayField } from './fields/array-field'
export { default as OneOfField } from './fields/one-of-field'
export { default as AnyOfField } from './fields/any-of-field'
export { default as APIField } from './fields/api-field'
export { default as AuthField } from './fields/auth-field'
export { default as BranchField } from './fields/branch-field'
export { default as CustomField } from './fields/custom-field'
export { default as DefaultFormField } from './fields/default-form-field'

// Utilities
export { buildValidationSchema } from '../core/validation'
export { cn } from './utils'

// Re-export key functions for backward compatibility
export {
  evaluateCondition,
  validateDependency,
  isEmpty,
  getValueByPath,
  deepEqual,
} from '../core'
