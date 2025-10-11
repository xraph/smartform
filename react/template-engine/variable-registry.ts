import * as standardFunctions from './functions' // Updated functions with new utilities
import type { TemplateFunction, VariableSuggestion } from './types'
import { getValueByPath } from './utils'

export class VariableRegistry {
  variables: Map<string, any>
  functions: Map<string, TemplateFunction>

  constructor() {
    this.variables = new Map<string, any>()
    this.functions = new Map<string, TemplateFunction>()
    this.registerStandardFunctions()
  }

  registerVariable(name: string, value: any): void {
    this.variables.set(name, value)
  }

  getVariable(path: string): { value: any; found: boolean } {
    const parts = path.split('.')
    if (parts.length === 0) {
      return { value: undefined, found: false }
    }

    const rootVarName = parts[0].split('[')[0] // Handle root like "items" from "items[0]"

    if (this.variables.has(rootVarName)) {
      const rootValue = this.variables.get(rootVarName)
      if (path === rootVarName) {
        // Direct access to root variable
        return { value: rootValue, found: true }
      }
      // Use getValueByPath for nested properties/array elements starting from the root object
      const value = getValueByPath({ [rootVarName]: rootValue }, path)

      if (value !== undefined) {
        return { value, found: true }
      }
    }

    if (this.variables.has(path)) {
      // Simple case: path is a direct variable name
      return { value: this.variables.get(path), found: true }
    }

    return { value: undefined, found: false }
  }

  registerFunction(name: string, fn: TemplateFunction): void {
    this.functions.set(name, fn)
  }

  getFunction(name: string): {
    func: TemplateFunction | undefined
    found: boolean
  } {
    const fn = this.functions.get(name)
    return { func: fn, found: fn !== undefined }
  }

  registerStandardFunctions(): void {
    // Core logic functions
    this.registerFunction('if', standardFunctions.funcIf)
    this.registerFunction('eq', standardFunctions.funcEquals)
    this.registerFunction('ne', standardFunctions.funcNotEquals)
    this.registerFunction('gt', standardFunctions.funcGreaterThan)
    this.registerFunction('lt', standardFunctions.funcLessThan)
    this.registerFunction('gte', standardFunctions.funcGreaterThanOrEqual)
    this.registerFunction('lte', standardFunctions.funcLessThanOrEqual)
    this.registerFunction('and', standardFunctions.funcAnd)
    this.registerFunction('or', standardFunctions.funcOr)

    // Arithmetic functions
    this.registerFunction('add', standardFunctions.funcAdd)
    this.registerFunction('subtract', standardFunctions.funcSubtract)
    this.registerFunction('multiply', standardFunctions.funcMultiply)
    this.registerFunction('divide', standardFunctions.funcDivide)
    this.registerFunction('mod', standardFunctions.funcModulo)
    this.registerFunction('round', standardFunctions.funcRound)
    this.registerFunction('abs', standardFunctions.funcAbs)
    this.registerFunction('ceil', standardFunctions.funcCeil)
    this.registerFunction('floor', standardFunctions.funcFloor)
    this.registerFunction('pow', standardFunctions.funcPow)
    this.registerFunction('sqrt', standardFunctions.funcSqrt)
    this.registerFunction('random', standardFunctions.funcRandom)

    // String functions
    this.registerFunction('concat', standardFunctions.funcConcat)
    this.registerFunction('length', standardFunctions.funcLength)
    this.registerFunction('substring', standardFunctions.funcSubstring)
    this.registerFunction('toLower', standardFunctions.funcToLower)
    this.registerFunction('toUpper', standardFunctions.funcToUpper)
    this.registerFunction('trim', standardFunctions.funcTrim)
    this.registerFunction('split', standardFunctions.funcSplit)
    this.registerFunction('replace', standardFunctions.funcReplace)
    this.registerFunction('replaceAll', standardFunctions.funcReplaceAll)
    this.registerFunction('indexOf', standardFunctions.funcIndexOf)
    this.registerFunction('lastIndexOf', standardFunctions.funcLastIndexOf)
    this.registerFunction('startsWith', standardFunctions.funcStartsWith)
    this.registerFunction('endsWith', standardFunctions.funcEndsWith)
    this.registerFunction('padStart', standardFunctions.funcPadStart)
    this.registerFunction('padEnd', standardFunctions.funcPadEnd)
    this.registerFunction('repeat', standardFunctions.funcRepeat)
    this.registerFunction('matches', standardFunctions.funcMatches)
    this.registerFunction('extract', standardFunctions.funcExtract)

    // Array functions
    this.registerFunction('join', standardFunctions.funcJoin)
    this.registerFunction('first', standardFunctions.funcFirst)
    this.registerFunction('last', standardFunctions.funcLast)
    this.registerFunction('count', standardFunctions.funcCount)
    this.registerFunction('slice', standardFunctions.funcSlice)
    this.registerFunction('reverse', standardFunctions.funcReverse)
    this.registerFunction('sort', standardFunctions.funcSort)
    this.registerFunction('contains', standardFunctions.funcContains)
    this.registerFunction('arrayIndexOf', standardFunctions.funcArrayIndexOf)
    this.registerFunction('unique', standardFunctions.funcUnique)
    this.registerFunction('flatten', standardFunctions.funcFlatten)
    this.registerFunction('max', standardFunctions.funcMax)
    this.registerFunction('min', standardFunctions.funcMin)
    this.registerFunction('sum', standardFunctions.funcSum)
    this.registerFunction('average', standardFunctions.funcAverage)

    // Object functions
    this.registerFunction('keys', standardFunctions.funcKeys)
    this.registerFunction('values', standardFunctions.funcValues)
    this.registerFunction('entries', standardFunctions.funcEntries)
    this.registerFunction('hasProperty', standardFunctions.funcHasProperty)
    this.registerFunction('get', standardFunctions.funcGet)
    this.registerFunction('merge', standardFunctions.funcMerge)

    // Type conversion functions
    this.registerFunction('toString', standardFunctions.funcToString)
    this.registerFunction('toNumber', standardFunctions.funcToNumber)
    this.registerFunction('toBool', standardFunctions.funcToBool)

    // Control flow functions
    this.registerFunction('default', standardFunctions.funcDefault)
    this.registerFunction('coalesce', standardFunctions.funcCoalesce)

    // Date functions
    this.registerFunction('now', standardFunctions.funcNow)
    this.registerFunction('formatDate', standardFunctions.funcFormatDate)
    this.registerFunction('parseDate', standardFunctions.funcParseDate)
    this.registerFunction('addDays', standardFunctions.funcAddDays)
    this.registerFunction('addMonths', standardFunctions.funcAddMonths)
    this.registerFunction('addYears', standardFunctions.funcAddYears)
    this.registerFunction('diffDays', standardFunctions.funcDiffDays)
    this.registerFunction('startOfDay', standardFunctions.funcStartOfDay)
    this.registerFunction('endOfDay', standardFunctions.funcEndOfDay)
    this.registerFunction('isAfter', standardFunctions.funcIsAfter)
    this.registerFunction('isBefore', standardFunctions.funcIsBefore)

    // Utility functions
    this.registerFunction('isEmpty', standardFunctions.funcIsEmpty)
    this.registerFunction('isNull', standardFunctions.funcIsNull)
    this.registerFunction('isUndefined', standardFunctions.funcIsUndefined)
    this.registerFunction('typeOf', standardFunctions.funcTypeOf)

    // Formatting
    this.registerFunction('format', standardFunctions.funcFormat)
  }

  // generateVariableSuggestions and helpers would go here
  // (Adapted from variable_suggestions.go)
  generateVariableSuggestions(): VariableSuggestion[] {
    const suggestions: VariableSuggestion[] = []

    // Add variables
    for (const [name, value] of this.variables.entries()) {
      const varType = this.getValueType(value)
      const rootSuggestion: VariableSuggestion = {
        expr: name,
        type: varType,
        description: `${name} variable`,
        value: this.getSampleValue(value),
        children: [], // Will be populated by nested suggestions
      }
      suggestions.push(rootSuggestion)

      const nestedSuggestions = this._generateNestedSuggestions(
        name,
        value,
        rootSuggestion,
      )
      suggestions.push(...nestedSuggestions)
    }

    // Add functions
    for (const [name] of this.functions.entries()) {
      const { signature, description } = this.getFunctionInfo(name)
      suggestions.push({
        expr: name,
        type: 'function',
        description: description,
        isFunction: true,
        signature: signature,
      })
    }
    return suggestions
  }

  private _generateNestedSuggestions(
    prefix: string,
    value: any,
    parentSuggestion?: VariableSuggestion,
  ): VariableSuggestion[] {
    const suggestions: VariableSuggestion[] = []

    if (typeof value === 'object' && value !== null) {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          const firstItem = value[0]
          const itemExpr = `${prefix}[0]`
          const itemType = this.getValueType(firstItem)

          const itemSuggestion: VariableSuggestion = {
            expr: itemExpr,
            type: itemType,
            description: `First element of ${prefix} array`,
            value: this.getSampleValue(firstItem),
            isNested: true,
          }
          suggestions.push(itemSuggestion)
          suggestions.push(
            ...this._generateNestedSuggestions(
              itemExpr,
              firstItem,
              itemSuggestion,
            ),
          )

          if (parentSuggestion) {
            // Update parent (the array itself) with ArrayInfo
            parentSuggestion.arrayInfo = {
              itemType: itemType,
              sampleAccess: itemExpr,
            }
          }
        }
      } else {
        // Plain object
        const childNames: string[] = []
        for (const key in value) {
          if (Object.prototype.hasOwnProperty.call(value, key)) {
            childNames.push(key)
            const propVal = value[key]
            const propExpr = `${prefix}.${key}`
            const propType = this.getValueType(propVal)

            const propSuggestion: VariableSuggestion = {
              expr: propExpr,
              type: propType,
              description: `Property of ${prefix}`,
              value: this.getSampleValue(propVal),
              isNested: true,
              children: [],
            }
            suggestions.push(propSuggestion)
            suggestions.push(
              ...this._generateNestedSuggestions(
                propExpr,
                propVal,
                propSuggestion,
              ),
            )
            if (
              propSuggestion.children &&
              propSuggestion.children.length === 0
            ) {
              // remove children if it's empty
              delete propSuggestion.children
            }
            if (parentSuggestion?.children) {
              parentSuggestion.children.push(key)
            }
          }
        }
        if (parentSuggestion?.children) {
          parentSuggestion.children.sort()
        }
      }
    }
    return suggestions
  }

  private getValueType(value: any): string {
    if (value === null || value === undefined) return 'null'
    if (typeof value === 'boolean') return 'boolean'
    if (typeof value === 'number') return 'number'
    if (typeof value === 'string') return 'string'
    if (value instanceof Date) return 'date'
    if (Array.isArray(value)) {
      return value.length > 0
        ? `array<${this.getValueType(value[0])}>`
        : 'array'
    }
    if (typeof value === 'object') return 'object'
    return typeof value
  }

  private getSampleValue(value: any): any {
    if (value === null || value === undefined) return null
    if (Array.isArray(value)) {
      return value.length > 0 ? [this.getSampleValue(value[0]), '...'] : []
    }
    if (typeof value === 'object' && !(value instanceof Date)) {
      const sample: Record<string, any> = {}
      const keys = Object.keys(value)
      const limit = 3
      for (let i = 0; i < Math.min(keys.length, limit); i++) {
        sample[keys[i]] = this.getSampleValue(value[keys[i]])
      }
      if (keys.length > limit) sample['...'] = '...'
      return sample
    }
    if (typeof value === 'string' && value.length > 20)
      return value.substring(0, 20) + '...'
    return value
  }

  private getFunctionInfo(name: string): {
    signature: string
    description: string
  } {
    const predefined: Record<
      string,
      { signature: string; description: string }
    > = {
      // Logic functions
      if: {
        signature: 'if(condition, trueValue, falseValue)',
        description: 'Returns trueValue if condition is true, otherwise falseValue',
      },
      eq: {
        signature: 'eq(value1, value2)',
        description: 'Returns true if value1 equals value2',
      },
      ne: {
        signature: 'ne(value1, value2)',
        description: 'Returns true if value1 does not equal value2',
      },
      gt: {
        signature: 'gt(value1, value2)',
        description: 'Returns true if value1 is greater than value2',
      },
      lt: {
        signature: 'lt(value1, value2)',
        description: 'Returns true if value1 is less than value2',
      },
      gte: {
        signature: 'gte(value1, value2)',
        description: 'Returns true if value1 is greater than or equal to value2',
      },
      lte: {
        signature: 'lte(value1, value2)',
        description: 'Returns true if value1 is less than or equal to value2',
      },
      and: {
        signature: 'and(value1, value2, ...)',
        description: 'Returns true if all values are truthy',
      },
      or: {
        signature: 'or(value1, value2, ...)',
        description: 'Returns true if any value is truthy',
      },

      // Math functions
      add: {
        signature: 'add(number1, number2, ...)',
        description: 'Adds numbers together',
      },
      subtract: {
        signature: 'subtract(number1, number2)',
        description: 'Subtracts second number from first',
      },
      multiply: {
        signature: 'multiply(number1, number2, ...)',
        description: 'Multiplies numbers together',
      },
      divide: {
        signature: 'divide(dividend, divisor)',
        description: 'Divides first number by second',
      },
      mod: {
        signature: 'mod(dividend, divisor)',
        description: 'Returns remainder of division',
      },
      round: {
        signature: 'round(number, decimals?)',
        description: 'Rounds number to specified decimal places',
      },
      abs: {
        signature: 'abs(number)',
        description: 'Returns absolute value of number',
      },
      ceil: {
        signature: 'ceil(number)',
        description: 'Returns smallest integer greater than or equal to number',
      },
      floor: {
        signature: 'floor(number)',
        description: 'Returns largest integer less than or equal to number',
      },
      pow: {
        signature: 'pow(base, exponent)',
        description: 'Returns base raised to the power of exponent',
      },
      sqrt: {
        signature: 'sqrt(number)',
        description: 'Returns square root of number',
      },
      random: {
        signature: 'random(min?, max?)',
        description: 'Returns random number between min and max (or 0-1)',
      },

      // String functions
      concat: {
        signature: 'concat(string1, string2, ...)',
        description: 'Concatenates strings together',
      },
      length: {
        signature: 'length(value)',
        description: 'Returns length of string, array, or object',
      },
      substring: {
        signature: 'substring(string, start, end?)',
        description: 'Returns substring from start to end index',
      },
      toLower: {
        signature: 'toLower(string)',
        description: 'Converts string to lowercase',
      },
      toUpper: {
        signature: 'toUpper(string)',
        description: 'Converts string to uppercase',
      },
      trim: {
        signature: 'trim(string)',
        description: 'Removes whitespace from both ends of string',
      },
      split: {
        signature: 'split(string, delimiter?)',
        description: 'Splits string into array by delimiter (default comma)',
      },
      replace: {
        signature: 'replace(string, search, replacement)',
        description: 'Replaces first occurrence of search with replacement',
      },
      replaceAll: {
        signature: 'replaceAll(string, search, replacement)',
        description: 'Replaces all occurrences of search with replacement',
      },
      indexOf: {
        signature: 'indexOf(string, search)',
        description: 'Returns index of first occurrence of search string',
      },
      lastIndexOf: {
        signature: 'lastIndexOf(string, search)',
        description: 'Returns index of last occurrence of search string',
      },
      startsWith: {
        signature: 'startsWith(string, search)',
        description: 'Returns true if string starts with search',
      },
      endsWith: {
        signature: 'endsWith(string, search)',
        description: 'Returns true if string ends with search',
      },
      padStart: {
        signature: 'padStart(string, length, padString?)',
        description: 'Pads string to length with characters at the start',
      },
      padEnd: {
        signature: 'padEnd(string, length, padString?)',
        description: 'Pads string to length with characters at the end',
      },
      repeat: {
        signature: 'repeat(string, count)',
        description: 'Repeats string count times',
      },
      matches: {
        signature: 'matches(string, pattern)',
        description: 'Returns true if string matches regex pattern',
      },
      extract: {
        signature: 'extract(string, pattern)',
        description: 'Extracts first match of regex pattern from string',
      },

      // Array functions
      join: {
        signature: 'join(array, separator)',
        description: 'Joins array elements into string with separator',
      },
      first: {
        signature: 'first(array)',
        description: 'Returns first element of array',
      },
      last: {
        signature: 'last(array)',
        description: 'Returns last element of array',
      },
      count: {
        signature: 'count(array)',
        description: 'Returns number of elements in array',
      },
      slice: {
        signature: 'slice(array, start, end?)',
        description: 'Returns portion of array from start to end index',
      },
      reverse: {
        signature: 'reverse(array)',
        description: 'Returns new array with elements in reverse order',
      },
      sort: {
        signature: 'sort(array)',
        description: 'Returns new array with elements sorted',
      },
      contains: {
        signature: 'contains(array, value)',
        description: 'Returns true if array contains value',
      },
      arrayIndexOf: {
        signature: 'arrayIndexOf(array, value)',
        description: 'Returns index of value in array',
      },
      unique: {
        signature: 'unique(array)',
        description: 'Returns new array with duplicate values removed',
      },
      flatten: {
        signature: 'flatten(array)',
        description: 'Returns new array with nested arrays flattened one level',
      },
      max: {
        signature: 'max(array)',
        description: 'Returns largest number in array',
      },
      min: {
        signature: 'min(array)',
        description: 'Returns smallest number in array',
      },
      sum: {
        signature: 'sum(array)',
        description: 'Returns sum of all numbers in array',
      },
      average: {
        signature: 'average(array)',
        description: 'Returns average of all numbers in array',
      },

      // Object functions
      keys: {
        signature: 'keys(object)',
        description: 'Returns array of object keys',
      },
      values: {
        signature: 'values(object)',
        description: 'Returns array of object values',
      },
      entries: {
        signature: 'entries(object)',
        description: 'Returns array of [key, value] pairs',
      },
      hasProperty: {
        signature: 'hasProperty(object, key)',
        description: 'Returns true if object has property with key',
      },
      get: {
        signature: 'get(object, key, defaultValue?)',
        description: 'Gets object property value with optional default',
      },
      merge: {
        signature: 'merge(object1, object2, ...)',
        description: 'Merges objects together into new object',
      },

      // Type conversion functions
      toString: {
        signature: 'toString(value)',
        description: 'Converts value to string',
      },
      toNumber: {
        signature: 'toNumber(value)',
        description: 'Converts value to number',
      },
      toBool: {
        signature: 'toBool(value)',
        description: 'Converts value to boolean',
      },

      // Control flow functions
      default: {
        signature: 'default(value, defaultValue)',
        description: 'Returns defaultValue if value is null, undefined, or empty string',
      },
      coalesce: {
        signature: 'coalesce(value1, value2, ...)',
        description: 'Returns the first non-null, non-empty value',
      },

      // Date functions
      now: {
        signature: 'now()',
        description: 'Returns the current date and time',
      },
      formatDate: {
        signature: 'formatDate(date, format?)',
        description: 'Formats date using pattern (default: yyyy-MM-dd)',
      },
      parseDate: {
        signature: 'parseDate(dateString)',
        description: 'Parses string into Date object',
      },
      addDays: {
        signature: 'addDays(date, days)',
        description: 'Adds specified number of days to date',
      },
      addMonths: {
        signature: 'addMonths(date, months)',
        description: 'Adds specified number of months to date',
      },
      addYears: {
        signature: 'addYears(date, years)',
        description: 'Adds specified number of years to date',
      },
      diffDays: {
        signature: 'diffDays(date1, date2)',
        description: 'Returns absolute difference in days between dates',
      },
      startOfDay: {
        signature: 'startOfDay(date)',
        description: 'Returns date at start of day (00:00:00)',
      },
      endOfDay: {
        signature: 'endOfDay(date)',
        description: 'Returns date at end of day (23:59:59)',
      },
      isAfter: {
        signature: 'isAfter(date1, date2)',
        description: 'Returns true if date1 is after date2',
      },
      isBefore: {
        signature: 'isBefore(date1, date2)',
        description: 'Returns true if date1 is before date2',
      },

      // Utility functions
      isEmpty: {
        signature: 'isEmpty(value)',
        description: 'Returns true if value is empty (null, undefined, empty string/array/object)',
      },
      isNull: {
        signature: 'isNull(value)',
        description: 'Returns true if value is null',
      },
      isUndefined: {
        signature: 'isUndefined(value)',
        description: 'Returns true if value is undefined',
      },
      typeOf: {
        signature: 'typeOf(value)',
        description: 'Returns type of value (null, array, date, or typeof result)',
      },

      // Formatting
      format: {
        signature: 'format(formatString, value1, value2, ...)',
        description: 'Formats string using %s, %d, %f, %j placeholders',
      },
    }
    return (
      predefined[name] || {
        signature: `${name}(...)`,
        description: 'Custom function',
      }
    )
  }
}