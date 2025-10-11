// validation-engine.ts - Updated to use consolidated logic and eliminate duplication

import { evaluateCondition, validateDependency } from './conditions'
import type {
  Condition,
  Field,
  FormSchema,
  ValidationResult,
  ValidationRule,
} from './types'
import { ValidationType } from './types'
import {
  deepEqual,
  getValueByPath,
  isEmpty,
  isFieldEmpty,
  isFileData,
} from './utils'

/**
 * Validator handles form validation against a schema
 * Now uses consolidated condition and validation logic
 */
export class Validator {
  private schema: FormSchema

  constructor(schema: FormSchema) {
    this.schema = schema
  }

  validateForm(data: Record<string, any>): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
    }

    for (const field of this.schema.fields) {
      this.validateField(field, data, '', result)
    }

    result.valid = !result.errors || result.errors.length === 0
    return result
  }

  private validateField(
    field: Field,
    data: Record<string, any>,
    prefix: string,
    result: ValidationResult,
  ): void {
    const fieldPath = prefix ? `${prefix}.${field.id}` : field.id

    // Use consolidated condition evaluation
    if (field.visible && !evaluateCondition(field.visible, data)) {
      return
    }

    const value = getValueByPath(data, fieldPath)

    // Check required fields - using consolidated isEmpty logic
    if (field.required && isFieldEmpty(value, field.type)) {
      result.errors?.push({
        fieldId: fieldPath,
        message: `${field.label} is required`,
        ruleType: 'required',
      })
    }

    // Check conditional required (requiredIf) - using consolidated condition evaluation
    if (
      field.requiredIf &&
      evaluateCondition(field.requiredIf, data) &&
      isFieldEmpty(value, field.type)
    ) {
      result.errors?.push({
        fieldId: fieldPath,
        message: `${field.label} is required based on other field values`,
        ruleType: 'requiredIf',
      })
    }

    // Skip other validations if value is empty and not required
    if (isFieldEmpty(value, field.type)) {
      return
    }

    // Apply field-specific validations
    if (field.validationRules) {
      for (const rule of field.validationRules) {
        const [valid, message] = this.applyValidationRule(
          rule,
          value,
          field,
          data,
        )
        if (!valid) {
          result.errors?.push({
            fieldId: fieldPath,
            message,
            ruleType: rule.type,
          })
        }
      }
    }

    // Handle nested fields (for group, object types)
    if (
      (field.type === 'group' || field.type === 'object') &&
      field.nested &&
      field.nested.length > 0
    ) {
      const nestedData: Record<string, any> =
        (value as Record<string, any>) || {}

      for (const nestedField of field.nested) {
        this.validateField(nestedField, nestedData, fieldPath, result)
      }
    }

    // Handle array fields
    if (field.type === 'array' && Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        if (field.nested && field.nested.length > 0) {
          const item = value[i]
          if (typeof item === 'object') {
            for (const nestedField of field.nested) {
              this.validateField(
                nestedField,
                item,
                `${fieldPath}[${i}]`,
                result,
              )
            }
          }
        }
      }
    }
  }

  /**
   * Updated validation rule application using consolidated utilities
   */
  private applyValidationRule(
    rule: ValidationRule,
    value: any,
    field: Field,
    data: Record<string, any>,
  ): [boolean, string] {
    switch (rule.type) {
      case 'required':
        return [!isFieldEmpty(value, field.type), rule.message]

      case 'requiredIf': {
        if (
          rule.parameters &&
          typeof rule.parameters === 'object' &&
          'type' in rule.parameters
        ) {
          const condition = rule.parameters as Condition
          if (evaluateCondition(condition, data)) {
            return [!isFieldEmpty(value, field.type), rule.message]
          }
        }
        return [true, '']
      }

      // File type validation using consolidated file utilities
      case 'fileType': {
        if (field.type === 'file' && isFileData(value)) {
          const allowedTypes = rule.parameters as string[]
          const fileData = value as any

          if (!fileData.mimeType && !fileData.ext) {
            return [false, rule.message]
          }

          // Check MIME type
          if (
            fileData.mimeType &&
            allowedTypes.some(type =>
              fileData.mimeType!.toLowerCase().includes(type.toLowerCase()),
            )
          ) {
            return [true, '']
          }

          // Check file extension
          if (
            fileData.ext &&
            allowedTypes.some(
              type =>
                fileData.ext!.toLowerCase() ===
                type.toLowerCase().replace('.', ''),
            )
          ) {
            return [true, '']
          }

          return [false, rule.message]
        }
        return [true, '']
      }

      // File size validation using consolidated file utilities
      case 'fileSize': {
        if (field.type === 'file' && isFileData(value)) {
          const maxSize = rule.parameters as number
          const fileData = value as any

          const fileSizeBytes = fileData.sizeBytes || fileData.size || 0
          return [fileSizeBytes <= maxSize, rule.message]
        }
        return [true, '']
      }

      case 'minLength': {
        if (typeof value === 'string') {
          const minLength = rule.parameters as number
          return [value.length >= minLength, rule.message]
        }
        return [false, rule.message]
      }

      case 'maxLength': {
        if (typeof value === 'string') {
          const maxLength = rule.parameters as number
          return [value.length <= maxLength, rule.message]
        }
        return [false, rule.message]
      }

      case 'pattern': {
        if (typeof value === 'string') {
          const pattern = rule.parameters as string
          try {
            const re = new RegExp(pattern)
            return [re.test(value), rule.message]
          } catch (e) {
            return [false, 'Invalid pattern']
          }
        }
        return [false, rule.message]
      }

      case 'min': {
        if (typeof value === 'number') {
          const min = rule.parameters as number
          return [value >= min, rule.message]
        }
        return [false, rule.message]
      }

      case 'max': {
        if (typeof value === 'number') {
          const max = rule.parameters as number
          return [value <= max, rule.message]
        }
        return [false, rule.message]
      }

      case 'email': {
        if (typeof value === 'string') {
          const re = /^[^@]+@[^@]+\.[^@]+$/
          return [re.test(value), rule.message]
        }
        return [false, rule.message]
      }

      case 'url': {
        if (typeof value === 'string') {
          const re = /^(http|https):\/\/[^\s/$.?#].[^\s]*$/
          return [re.test(value), rule.message]
        }
        return [false, rule.message]
      }

      case ValidationType.ImageDimensions:
        // Implementation would check image dimensions from FileData
        return [true, rule.message]

      case 'dependency':
        // Use consolidated dependency validation
        return [
          validateDependency(rule.parameters as Record<string, any>, data),
          rule.message,
        ]

      case 'unique':
        return [true, rule.message]

      case 'custom':
        return [true, rule.message]

      default:
        return [true, '']
    }
  }

  /**
   * Helper method to find a field by path
   */
  private findFieldByPath(path: string): Field | undefined {
    const parts = path.split('.')
    let fields = this.schema.fields
    let field: Field | undefined

    for (const part of parts) {
      field = fields.find(f => f.id === part)
      if (!field) return undefined
      if (field.nested) {
        fields = field.nested
      }
    }

    return field
  }

  // Expose consolidated utilities as public methods for backward compatibility
  evaluateCondition(condition: Condition, data: Record<string, any>): boolean {
    return evaluateCondition(condition, data)
  }

  getValueByPath(data: Record<string, any>, path: string): any {
    return getValueByPath(data, path)
  }

  isEmpty(value: any): boolean {
    return isEmpty(value)
  }

  isFieldEmpty(value: any, fieldType?: string): boolean {
    return isFieldEmpty(value, fieldType)
  }

  deepEqual(a: any, b: any): boolean {
    return deepEqual(a, b)
  }
}
