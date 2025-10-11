// conditions.ts - Consolidated condition evaluation logic

import { Logger } from '../logger'
import { type Condition, ConditionType } from './types'
import { deepEqual, getValueByPath, isEmpty } from './utils'

const log = Logger.withContext()

/**
 * Evaluates a condition against form data
 * This is the single source of truth for condition evaluation
 */
export const evaluateCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition) return true

  switch (condition.type) {
    case ConditionType.Simple:
      return evaluateSimpleCondition(condition, formState)

    case ConditionType.And:
      return evaluateAndCondition(condition, formState)

    case ConditionType.Or:
      return evaluateOrCondition(condition, formState)

    case ConditionType.Not:
      return evaluateNotCondition(condition, formState)

    case ConditionType.Exists:
      return evaluateExistsCondition(condition, formState)

    case ConditionType.Expression:
      return evaluateExpressionCondition(condition, formState)

    default:
      log.warn(`Unknown condition type: ${condition.type}`)
      return true
  }
}

/**
 * Evaluates a simple condition comparing a field value against a specified value
 */
const evaluateSimpleCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition.field) {
    log.warn('Simple condition missing field property')
    return true
  }

  const fieldValue = getValueByPath(formState, condition.field)

  switch (condition.operator) {
    case 'eq':
      return deepEqual(fieldValue, condition.value)

    case 'neq':
      return !deepEqual(fieldValue, condition.value)

    case 'contains': {
      if (
        typeof fieldValue === 'string' &&
        typeof condition.value === 'string'
      ) {
        return fieldValue.includes(condition.value)
      }
      if (Array.isArray(fieldValue)) {
        return fieldValue.includes(condition.value)
      }
      return false
    }

    case 'startsWith': {
      if (
        typeof fieldValue === 'string' &&
        typeof condition.value === 'string'
      ) {
        return fieldValue.startsWith(condition.value)
      }
      return false
    }

    case 'endsWith': {
      if (
        typeof fieldValue === 'string' &&
        typeof condition.value === 'string'
      ) {
        return fieldValue.endsWith(condition.value)
      }
      return false
    }

    case 'gt': {
      if (
        typeof fieldValue === 'number' &&
        typeof condition.value === 'number'
      ) {
        return fieldValue > condition.value
      }
      return false
    }

    case 'gte': {
      if (
        typeof fieldValue === 'number' &&
        typeof condition.value === 'number'
      ) {
        return fieldValue >= condition.value
      }
      return false
    }

    case 'lt': {
      if (
        typeof fieldValue === 'number' &&
        typeof condition.value === 'number'
      ) {
        return fieldValue < condition.value
      }
      return false
    }

    case 'lte': {
      if (
        typeof fieldValue === 'number' &&
        typeof condition.value === 'number'
      ) {
        return fieldValue <= condition.value
      }
      return false
    }

    default:
      log.warn(`Unknown operator: ${condition.operator}`)
      return false
  }
}

/**
 * Evaluates an AND condition (all sub-conditions must be true)
 */
const evaluateAndCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition.conditions || condition.conditions.length === 0) {
    return true
  }

  return condition.conditions.every(c => evaluateCondition(c, formState))
}

/**
 * Evaluates an OR condition (at least one sub-condition must be true)
 */
const evaluateOrCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition.conditions || condition.conditions.length === 0) {
    return false
  }

  return condition.conditions.some(c => evaluateCondition(c, formState))
}

/**
 * Evaluates a NOT condition (negates a sub-condition)
 */
const evaluateNotCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition.conditions || condition.conditions.length === 0) {
    return true
  }

  const firstCondition = condition.conditions[0]
  if (!firstCondition) {
    return true
  }

  return !evaluateCondition(firstCondition, formState)
}

/**
 * Evaluates an EXISTS condition (field exists and is not empty)
 */
const evaluateExistsCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition.field) {
    log.warn('Exists condition missing field property')
    return false
  }

  const value = getValueByPath(formState, condition.field)
  return !isEmpty(value)
}

/**
 * Evaluates a custom expression condition
 */
const evaluateExpressionCondition = (
  condition: Condition,
  formState: Record<string, any>,
): boolean => {
  if (!condition.expression) {
    log.warn('Expression condition missing expression property')
    return true
  }

  try {
    // WARNING: Using new Function is potentially dangerous if expressions are user-provided
    // You should use a safer alternative in production (like a proper expression evaluator)
    const evalFunc = new Function('data', `return ${condition.expression}`)
    return Boolean(evalFunc(formState))
  } catch (error) {
    log.error(`Error evaluating expression: ${condition.expression}`, error)
    return false
  }
}

/**
 * Validates dependency between fields
 * Used for complex field interdependencies
 */
export const validateDependency = (
  dependency: Record<string, any>,
  formState: Record<string, any>,
): boolean => {
  const dependsOn = dependency.field as string
  const operator = dependency.operator as string
  const expectedValue = dependency.value

  if (!dependsOn || !operator) {
    return false
  }

  const dependentValue = getValueByPath(formState, dependsOn)

  switch (operator) {
    case 'eq':
      return deepEqual(dependentValue, expectedValue)
    case 'neq':
      return !deepEqual(dependentValue, expectedValue)
    case 'gt':
      return (
        typeof dependentValue === 'number' &&
        typeof expectedValue === 'number' &&
        dependentValue > expectedValue
      )
    case 'gte':
      return (
        typeof dependentValue === 'number' &&
        typeof expectedValue === 'number' &&
        dependentValue >= expectedValue
      )
    case 'lt':
      return (
        typeof dependentValue === 'number' &&
        typeof expectedValue === 'number' &&
        dependentValue < expectedValue
      )
    case 'lte':
      return (
        typeof dependentValue === 'number' &&
        typeof expectedValue === 'number' &&
        dependentValue <= expectedValue
      )
    default:
      log.warn(`Unknown dependency operator: ${operator}`)
      return false
  }
}
