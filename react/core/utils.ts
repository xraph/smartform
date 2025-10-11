import type { FileData } from './types'

/**
 * Checks if a value is empty based on its type
 */
export const isEmpty = (value: any): boolean => {
  if (value === null || value === undefined) {
    return true
  }

  if (typeof value === 'string') {
    return value.trim() === ''
  }

  if (Array.isArray(value)) {
    return value.length === 0
  }

  if (typeof value === 'object') {
    return Object.keys(value).length === 0
  }

  return false
}

/**
 * Checks if a field value is empty, with special handling for different field types
 */
export const isFieldEmpty = (value: any, fieldType?: string): boolean => {
  if (value === null || value === undefined) {
    return true
  }

  // Special handling for file fields
  if (fieldType === 'file') {
    return !isFileData(value)
  }

  switch (typeof value) {
    case 'string':
      return value.trim() === ''
    case 'object': {
      if (Array.isArray(value)) {
        return value.length === 0
      }
      return Object.keys(value).length === 0
    }
    case 'boolean':
      return !value
    case 'number':
      return value === 0
    default:
      return false
  }
}

/**
 * Type guard to check if a value is a valid FileData object
 */
export const isFileData = (value: any): value is FileData => {
  if (!value || typeof value !== 'object') {
    return false
  }
  if (typeof value.fileName !== 'string' || value.fileName.length === 0) {
    return false
  }
  const hasLocation =
    (typeof value.url === 'string' && value.url.length > 0) ||
    (typeof value.src === 'string' && value.src.length > 0) ||
    (typeof value.path === 'string' && value.path.length > 0) ||
    (typeof value.downloadUrl === 'string' && value.downloadUrl.length > 0)

  return hasLocation
}

/**
 * Gets a value from a nested object using dot notation
 * Handles array indexing like "items[0].name"
 */
export const getValueByPath = (obj: Record<string, any>, path: string): any => {
  const parts = path.split('.')
  const arrayRegex = /(.*)\[(\d+)\]$/
  let current = obj

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    const matches = part.match(arrayRegex)

    if (matches) {
      const fieldName = matches[1]
      const indexStr = matches[2]
      const arr = current[fieldName]

      if (!arr || !Array.isArray(arr)) {
        return undefined
      }

      const index = Number.parseInt(indexStr, 10)
      if (index < 0 || index >= arr.length) {
        return undefined
      }

      if (i === parts.length - 1) {
        return arr[index]
      }

      if (typeof arr[index] === 'object' && arr[index] !== null) {
        current = arr[index]
      } else {
        return undefined
      }
    } else {
      if (i === parts.length - 1) {
        return current[part]
      }

      if (current[part] && typeof current[part] === 'object') {
        current = current[part]
      } else {
        return undefined
      }
    }
  }

  return undefined
}

/**
 * Performs a deep equality check between two values
 */
export const deepEqual = (a: any, b: any): boolean => {
  if (a === b) {
    return true
  }

  if (a === null || a === undefined || b === null || b === undefined) {
    return false
  }

  if (typeof a !== typeof b) {
    return false
  }

  if (typeof a !== 'object') {
    return a === b
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false
    }

    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) {
        return false
      }
    }

    return true
  }

  const keysA = Object.keys(a)
  const keysB = Object.keys(b)

  if (keysA.length !== keysB.length) {
    return false
  }

  for (const key of keysA) {
    if (!keysB.includes(key) || !deepEqual(a[key], b[key])) {
      return false
    }
  }

  return true
}
