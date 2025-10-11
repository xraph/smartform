// Helper from functions.go
export function toNumber(value: any): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') {
    const num = Number.parseFloat(value)
    if (!isNaN(num)) return num
    throw new Error(
      `string value '${value}' is not numeric and cannot be converted to a number`,
    )
  }
  if (typeof value === 'boolean') return value ? 1 : 0 // Common conversion
  throw new Error(
    `value ${value} (type ${typeof value}) is not numeric and cannot be converted to a number`,
  )
}

export function funcIf(args: any[]): any {
  //
  if (args.length !== 3)
    throw new Error(
      'if function requires 3 arguments: condition, trueValue, falseValue',
    )
  let condition = args[0]
  // Truthiness in JS is often sufficient, but to mirror Go's specific bool conversion:
  if (typeof condition !== 'boolean') {
    if (condition === null || condition === undefined) condition = false
    else if (typeof condition === 'number') condition = condition !== 0
    else if (typeof condition === 'string') condition = condition !== ''
    else condition = Boolean(condition) // General JS truthiness for other types
  }
  return condition ? args[1] : args[2]
}

export function funcEquals(args: any[]): boolean {
  //
  if (args.length !== 2) throw new Error('eq function requires 2 arguments')
  // JS loose equality `==` might be closer to some of Go's flexible comparisons,
  // but strict equality `===` is generally safer.
  // The Go version has special numeric handling.
  const a = args[0]
  const b = args[1]
  if (typeof a === 'number' && typeof b === 'number') return a === b
  if (
    (typeof a === 'number' || typeof a === 'string') &&
    (typeof b === 'number' || typeof b === 'string')
  ) {
    // Attempt numeric comparison if one is string and other is number after conversion
    const numA = typeof a === 'string' ? toNumber(a) : a
    const numB = typeof b === 'string' ? toNumber(b) : b
    if (!isNaN(numA) && !isNaN(numB)) return numA === numB
  }
  return a === b // Fallback to strict equality
}

export function funcNotEquals(args: any[]): boolean {
  //
  if (args.length !== 2) throw new Error('ne function requires 2 arguments')
  // Similar logic to funcEquals for consistency
  const a = args[0]
  const b = args[1]
  if (typeof a === 'number' && typeof b === 'number') return a !== b
  if (
    (typeof a === 'number' || typeof a === 'string') &&
    (typeof b === 'number' || typeof b === 'string')
  ) {
    const numA = typeof a === 'string' ? toNumber(a) : a
    const numB = typeof b === 'string' ? toNumber(b) : b
    if (!isNaN(numA) && !isNaN(numB)) return numA !== numB
  }
  return a !== b
}

export function funcGreaterThan(args: any[]): boolean {
  //
  if (args.length !== 2) throw new Error('gt function requires 2 arguments')
  const n1 = toNumber(args[0])
  const n2 = toNumber(args[1])
  if (isNaN(n1) || isNaN(n2)) {
    // Fallback to string comparison if not both numbers
    if (typeof args[0] === 'string' && typeof args[1] === 'string') {
      return args[0] > args[1]
    }
    throw new Error(
      `Incomparable types for gt: ${typeof args[0]} and ${typeof args[1]}`,
    )
  }
  return n1 > n2
}
export function funcLessThan(args: any[]): boolean {
  /* ... similar to gt ... */ //
  if (args.length !== 2) throw new Error('lt function requires 2 arguments')
  const n1 = toNumber(args[0])
  const n2 = toNumber(args[1])
  if (isNaN(n1) || isNaN(n2)) {
    if (typeof args[0] === 'string' && typeof args[1] === 'string') {
      return args[0] < args[1]
    }
    throw new Error(
      `Incomparable types for lt: ${typeof args[0]} and ${typeof args[1]}`,
    )
  }
  return n1 < n2
}
export function funcGreaterThanOrEqual(args: any[]): boolean {
  /* ... */ //
  if (args.length !== 2) throw new Error('gte function requires 2 arguments')
  const n1 = toNumber(args[0])
  const n2 = toNumber(args[1])
  if (isNaN(n1) || isNaN(n2)) {
    if (typeof args[0] === 'string' && typeof args[1] === 'string') {
      return args[0] >= args[1]
    }
    throw new Error(
      `Incomparable types for gte: ${typeof args[0]} and ${typeof args[1]}`,
    )
  }
  return n1 >= n2
}
export function funcLessThanOrEqual(args: any[]): boolean {
  /* ... */ //
  if (args.length !== 2) throw new Error('lte function requires 2 arguments')
  const n1 = toNumber(args[0])
  const n2 = toNumber(args[1])
  if (isNaN(n1) || isNaN(n2)) {
    if (typeof args[0] === 'string' && typeof args[1] === 'string') {
      return args[0] <= args[1]
    }
    throw new Error(
      `Incomparable types for lte: ${typeof args[0]} and ${typeof args[1]}`,
    )
  }
  return n1 <= n2
}

export function funcAdd(args: any[]): number {
  //
  if (args.length < 2) throw new Error('add requires at least 2 arguments')
  return args.reduce((sum, current) => sum + toNumber(current), 0)
}
export function funcSubtract(args: any[]): number {
  //
  if (args.length !== 2)
    throw new Error('subtract requires exactly 2 arguments')
  return toNumber(args[0]) - toNumber(args[1])
}
export function funcMultiply(args: any[]): number {
  //
  if (args.length < 2) throw new Error('multiply requires at least 2 arguments')
  return args.reduce((prod, current) => prod * toNumber(current), 1)
}
export function funcDivide(args: any[]): number {
  //
  if (args.length !== 2) throw new Error('divide requires exactly 2 arguments')
  const divisor = toNumber(args[1])
  if (divisor === 0) throw new Error('division by zero')
  return toNumber(args[0]) / divisor
}
export function funcModulo(args: any[]): number {
  //
  if (args.length !== 2) throw new Error('mod requires exactly 2 arguments')
  const divisor = toNumber(args[1])
  if (divisor === 0) throw new Error('modulo by zero')
  return toNumber(args[0]) % divisor
}
export function funcRound(args: any[]): number {
  //
  if (args.length < 1 || args.length > 2)
    throw new Error('round requires 1 or 2 arguments')
  const num = toNumber(args[0])
  const decimals = args.length === 2 ? toNumber(args[1]) : 0
  const factor = Math.pow(10, decimals)
  return Math.round(num * factor) / factor
}

export function funcConcat(args: any[]): string {
  //
  return args.map(String).join('')
}
export function funcLength(args: any[]): number {
  //
  if (args.length !== 1) throw new Error('length requires exactly 1 argument')
  const val = args[0]
  if (typeof val === 'string' || Array.isArray(val)) return val.length
  if (typeof val === 'object' && val !== null) return Object.keys(val).length
  throw new Error('cannot get length of this type')
}
export function funcSubstring(args: any[]): string {
  //
  if (args.length < 2 || args.length > 3)
    throw new Error('substring requires 2 or 3 arguments')
  const str = String(args[0])
  const start = Math.max(0, toNumber(args[1]))
  if (args.length === 2) return str.substring(start)
  const end = toNumber(args[2])
  return str.substring(start, end)
}
export function funcToLower(args: any[]): string {
  //
  if (args.length !== 1) throw new Error('toLower requires exactly 1 argument')
  return String(args[0]).toLowerCase()
}
export function funcToUpper(args: any[]): string {
  //
  if (args.length !== 1) throw new Error('toUpper requires exactly 1 argument')
  return String(args[0]).toUpperCase()
}
export function funcTrim(args: any[]): string {
  //
  if (args.length !== 1) throw new Error('trim requires exactly 1 argument')
  return String(args[0]).trim()
}

export function funcJoin(args: any[]): string {
  //
  if (args.length !== 2) throw new Error('join requires exactly 2 arguments')
  if (!Array.isArray(args[0]))
    throw new Error('first argument must be an array')
  return args[0].map(String).join(String(args[1]))
}
export function funcFirst(args: any[]): any {
  //
  if (args.length !== 1) throw new Error('first requires exactly 1 argument')
  if (!Array.isArray(args[0])) throw new Error('argument must be an array')
  return args[0].length > 0 ? args[0][0] : null
}
export function funcLast(args: any[]): any {
  //
  if (args.length !== 1) throw new Error('last requires exactly 1 argument')
  if (!Array.isArray(args[0])) throw new Error('argument must be an array')
  return args[0].length > 0 ? args[0][args[0].length - 1] : null
}
export function funcCount(args: any[]): number {
  //
  if (args.length !== 1) throw new Error('count requires exactly 1 argument')
  if (!Array.isArray(args[0])) throw new Error('argument must be an array')
  return args[0].length
}

export function funcToString(args: any[]): string {
  //
  if (args.length !== 1) throw new Error('toString requires exactly 1 argument')
  return String(args[0])
}
export function funcToNumber(args: any[]): number {
  //
  if (args.length !== 1) throw new Error('toNumber requires exactly 1 argument')
  return toNumber(args[0]) // Uses the helper
}
export function funcToBool(args: any[]): boolean {
  //
  if (args.length !== 1) throw new Error('toBool requires exactly 1 argument')
  const val = args[0]
  if (typeof val === 'boolean') return val
  if (typeof val === 'number') return val !== 0
  if (typeof val === 'string') {
    const lower = val.toLowerCase()
    return lower === 'true' || lower === 'yes' || lower === '1'
  }
  return Boolean(val) // General JS truthiness for other non-empty/non-null values
}

export function funcDefault(args: any[]): any {
  //
  if (args.length !== 2) throw new Error('default requires exactly 2 arguments')
  const value = args[0]
  const defaultValue = args[1]
  if (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value === '')
  ) {
    return defaultValue
  }
  return value
}
export function funcCoalesce(args: any[]): any {
  //
  if (args.length < 1) throw new Error('coalesce requires at least 1 argument')
  for (const arg of args) {
    if (arg !== null && arg !== undefined) {
      if (typeof arg === 'string' && arg === '') continue // Skip empty strings
      return arg
    }
  }
  return args.length > 0 ? args[args.length - 1] : null // Return last if all are null/empty, or null if no args
}

export function funcNow(args: any[]): Date {
  //
  if (args.length !== 0) throw new Error('now function takes no arguments')
  return new Date()
}

export function funcFormatDate(args: any[]): string {
  //
  if (args.length < 1 || args.length > 2)
    throw new Error('formatDate requires 1 or 2 arguments')
  const dateInput = args[0]
  const formatStr = args.length === 2 ? String(args[1]) : 'yyyy-MM-dd' // Default format

  let dateObj: Date
  if (dateInput instanceof Date) {
    dateObj = dateInput
  } else if (typeof dateInput === 'string' || typeof dateInput === 'number') {
    dateObj = new Date(dateInput)
    if (isNaN(dateObj.getTime())) {
      throw new Error('Invalid date value for formatDate')
    }
  } else {
    throw new Error(
      'First argument to formatDate must be a date, string, or number',
    )
  }

  // Basic date formatting (a proper library like date-fns or moment would be better for complex formats)
  // This is a simplified version. Go's "2006-01-02" is a reference layout.
  // JavaScript's Date methods or a library are needed for flexible formatting.
  // Example for "yyyy-MM-dd":
  const year = dateObj.getFullYear()
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0')
  const day = dateObj.getDate().toString().padStart(2, '0')
  const hours = dateObj.getHours().toString().padStart(2, '0')
  const minutes = dateObj.getMinutes().toString().padStart(2, '0')
  const seconds = dateObj.getSeconds().toString().padStart(2, '0')

  let result = formatStr
  result = result.replace(/yyyy/g, String(year))
  result = result.replace(/MM/g, month)
  result = result.replace(/dd/g, day)
  result = result.replace(/HH/g, hours)
  result = result.replace(/mm/g, minutes)
  result = result.replace(/ss/g, seconds)
  // Add more replacements as needed (e.g., yy, M, d, H, m, s)

  return result
}

export function funcAddDays(args: any[]): Date {
  //
  if (args.length !== 2) throw new Error('addDays requires 2 arguments')
  const dateInput = args[0]
  const daysToAdd = toNumber(args[1])

  let dateObj: Date
  if (dateInput instanceof Date) {
    dateObj = new Date(dateInput.getTime()) // Clone to avoid modifying original
  } else if (typeof dateInput === 'string' || typeof dateInput === 'number') {
    dateObj = new Date(dateInput)
    if (isNaN(dateObj.getTime())) {
      throw new Error('Invalid date value for addDays')
    }
  } else {
    throw new Error(
      'First argument to addDays must be a date, string, or number',
    )
  }
  dateObj.setDate(dateObj.getDate() + daysToAdd)
  return dateObj
}

export function funcAnd(args: any[]): boolean {
  //
  if (args.length === 0) return true // Consistent with Go
  for (const arg of args) {
    // JS truthiness: null, undefined, false, 0, NaN, "" are falsy
    if (!arg) return false
  }
  return true
}
export function funcOr(args: any[]): boolean {
  //
  if (args.length === 0) return false // Consistent with Go
  for (const arg of args) {
    if (arg) return true
  }
  return false
}

export function funcFormat(args: any[]): string {
  //
  if (args.length < 1)
    throw new Error('format function requires at least 1 argument')
  const formatString = String(args[0])
  const values = args.slice(1)

  // Very basic %s, %d, %f, %j (JSON) support. Not as robust as Go's fmt.Sprintf.
  // For a full port, a sprintf-js library would be better.
  let i = 0
  return formatString.replace(/%[sdfj%]/g, match => {
    if (match === '%%') return '%'
    if (i >= values.length) return match // Not enough arguments
    const value = values[i++]
    switch (match) {
      case '%s':
        return String(value)
      case '%d':
        return String(Math.floor(Number(value)))
      case '%f':
        return String(Number(value))
      case '%j':
        return JSON.stringify(value)
      default:
        return match
    }
  })
}


// String Functions
export function funcSplit(args: any[]): string[] {
  if (args.length < 1 || args.length > 2)
    throw new Error('split requires 1 or 2 arguments')
  const str = String(args[0])
  const delimiter = args.length === 2 ? String(args[1]) : ','
  return str.split(delimiter)
}

export function funcReplace(args: any[]): string {
  if (args.length !== 3) throw new Error('replace requires exactly 3 arguments')
  const str = String(args[0])
  const searchValue = String(args[1])
  const replaceValue = String(args[2])
  return str.replace(searchValue, replaceValue)
}

export function funcReplaceAll(args: any[]): string {
  if (args.length !== 3) throw new Error('replaceAll requires exactly 3 arguments')
  const str = String(args[0])
  const searchValue = String(args[1])
  const replaceValue = String(args[2])
  return str.replace(new RegExp(searchValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replaceValue)
}

export function funcIndexOf(args: any[]): number {
  if (args.length !== 2) throw new Error('indexOf requires exactly 2 arguments')
  const str = String(args[0])
  const searchValue = String(args[1])
  return str.indexOf(searchValue)
}

export function funcLastIndexOf(args: any[]): number {
  if (args.length !== 2) throw new Error('lastIndexOf requires exactly 2 arguments')
  const str = String(args[0])
  const searchValue = String(args[1])
  return str.lastIndexOf(searchValue)
}

export function funcStartsWith(args: any[]): boolean {
  if (args.length !== 2) throw new Error('startsWith requires exactly 2 arguments')
  const str = String(args[0])
  const searchValue = String(args[1])
  return str.startsWith(searchValue)
}

export function funcEndsWith(args: any[]): boolean {
  if (args.length !== 2) throw new Error('endsWith requires exactly 2 arguments')
  const str = String(args[0])
  const searchValue = String(args[1])
  return str.endsWith(searchValue)
}

export function funcPadStart(args: any[]): string {
  if (args.length < 2 || args.length > 3)
    throw new Error('padStart requires 2 or 3 arguments')
  const str = String(args[0])
  const targetLength = toNumber(args[1])
  const padString = args.length === 3 ? String(args[2]) : ' '
  return str.padStart(targetLength, padString)
}

export function funcPadEnd(args: any[]): string {
  if (args.length < 2 || args.length > 3)
    throw new Error('padEnd requires 2 or 3 arguments')
  const str = String(args[0])
  const targetLength = toNumber(args[1])
  const padString = args.length === 3 ? String(args[2]) : ' '
  return str.padEnd(targetLength, padString)
}

export function funcRepeat(args: any[]): string {
  if (args.length !== 2) throw new Error('repeat requires exactly 2 arguments')
  const str = String(args[0])
  const count = toNumber(args[1])
  if (count < 0) throw new Error('repeat count must be non-negative')
  return str.repeat(count)
}

// Array Functions
export function funcSlice(args: any[]): any[] {
  if (args.length < 2 || args.length > 3)
    throw new Error('slice requires 2 or 3 arguments')
  if (!Array.isArray(args[0]))
    throw new Error('first argument must be an array')
  const arr = args[0]
  const start = toNumber(args[1])
  const end = args.length === 3 ? toNumber(args[2]) : undefined
  return arr.slice(start, end)
}

export function funcReverse(args: any[]): any[] {
  if (args.length !== 1) throw new Error('reverse requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  return [...args[0]].reverse()
}

export function funcSort(args: any[]): any[] {
  if (args.length !== 1) throw new Error('sort requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  return [...args[0]].sort()
}

export function funcContains(args: any[]): boolean {
  if (args.length !== 2) throw new Error('contains requires exactly 2 arguments')
  if (!Array.isArray(args[0]))
    throw new Error('first argument must be an array')
  return args[0].includes(args[1])
}

export function funcArrayIndexOf(args: any[]): number {
  if (args.length !== 2) throw new Error('arrayIndexOf requires exactly 2 arguments')
  if (!Array.isArray(args[0]))
    throw new Error('first argument must be an array')
  return args[0].indexOf(args[1])
}

export function funcUnique(args: any[]): any[] {
  if (args.length !== 1) throw new Error('unique requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  return [...new Set(args[0])]
}

export function funcFlatten(args: any[]): any[] {
  if (args.length !== 1) throw new Error('flatten requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  return args[0].flat()
}

export function funcMax(args: any[]): number {
  if (args.length !== 1) throw new Error('max requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  const numbers = args[0].map(toNumber)
  return Math.max(...numbers)
}

export function funcMin(args: any[]): number {
  if (args.length !== 1) throw new Error('min requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  const numbers = args[0].map(toNumber)
  return Math.min(...numbers)
}

export function funcSum(args: any[]): number {
  if (args.length !== 1) throw new Error('sum requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  return args[0].reduce((sum, val) => sum + toNumber(val), 0)
}

export function funcAverage(args: any[]): number {
  if (args.length !== 1) throw new Error('average requires exactly 1 argument')
  if (!Array.isArray(args[0]))
    throw new Error('argument must be an array')
  if (args[0].length === 0) throw new Error('cannot calculate average of empty array')
  const sum = args[0].reduce((sum, val) => sum + toNumber(val), 0)
  return sum / args[0].length
}

// Object Functions
export function funcKeys(args: any[]): string[] {
  if (args.length !== 1) throw new Error('keys requires exactly 1 argument')
  if (typeof args[0] !== 'object' || args[0] === null)
    throw new Error('argument must be an object')
  return Object.keys(args[0])
}

export function funcValues(args: any[]): any[] {
  if (args.length !== 1) throw new Error('values requires exactly 1 argument')
  if (typeof args[0] !== 'object' || args[0] === null)
    throw new Error('argument must be an object')
  return Object.values(args[0])
}

export function funcEntries(args: any[]): [string, any][] {
  if (args.length !== 1) throw new Error('entries requires exactly 1 argument')
  if (typeof args[0] !== 'object' || args[0] === null)
    throw new Error('argument must be an object')
  return Object.entries(args[0])
}

export function funcHasProperty(args: any[]): boolean {
  if (args.length !== 2) throw new Error('hasProperty requires exactly 2 arguments')
  if (typeof args[0] !== 'object' || args[0] === null)
    throw new Error('first argument must be an object')
  const key = String(args[1])
  return Object.prototype.hasOwnProperty.call(args[0], key)
}

export function funcGet(args: any[]): any {
  if (args.length < 2 || args.length > 3)
    throw new Error('get requires 2 or 3 arguments')
  if (typeof args[0] !== 'object' || args[0] === null)
    throw new Error('first argument must be an object')
  const key = String(args[1])
  const defaultValue = args.length === 3 ? args[2] : undefined
  return args[0][key] !== undefined ? args[0][key] : defaultValue
}

export function funcMerge(args: any[]): Record<string, any> {
  if (args.length < 1) throw new Error('merge requires at least 1 argument')
  const result: Record<string, any> = {}
  for (const arg of args) {
    if (typeof arg !== 'object' || arg === null || Array.isArray(arg))
      throw new Error('all arguments must be objects')
    Object.assign(result, arg)
  }
  return result
}

// Math Functions
export function funcAbs(args: any[]): number {
  if (args.length !== 1) throw new Error('abs requires exactly 1 argument')
  return Math.abs(toNumber(args[0]))
}

export function funcCeil(args: any[]): number {
  if (args.length !== 1) throw new Error('ceil requires exactly 1 argument')
  return Math.ceil(toNumber(args[0]))
}

export function funcFloor(args: any[]): number {
  if (args.length !== 1) throw new Error('floor requires exactly 1 argument')
  return Math.floor(toNumber(args[0]))
}

export function funcPow(args: any[]): number {
  if (args.length !== 2) throw new Error('pow requires exactly 2 arguments')
  return Math.pow(toNumber(args[0]), toNumber(args[1]))
}

export function funcSqrt(args: any[]): number {
  if (args.length !== 1) throw new Error('sqrt requires exactly 1 argument')
  const value = toNumber(args[0])
  if (value < 0) throw new Error('cannot take square root of negative number')
  return Math.sqrt(value)
}

export function funcRandom(args: any[]): number {
  if (args.length > 2) throw new Error('random requires 0, 1, or 2 arguments')
  if (args.length === 0) return Math.random()
  if (args.length === 1) return Math.random() * toNumber(args[0])
  const min = toNumber(args[0])
  const max = toNumber(args[1])
  return Math.random() * (max - min) + min
}

// Enhanced Date Functions
export function funcParseDate(args: any[]): Date {
  if (args.length !== 1) throw new Error('parseDate requires exactly 1 argument')
  const dateObj = new Date(args[0])
  if (isNaN(dateObj.getTime())) {
    throw new Error('Invalid date value for parseDate')
  }
  return dateObj
}

export function funcAddMonths(args: any[]): Date {
  if (args.length !== 2) throw new Error('addMonths requires 2 arguments')
  const dateInput = args[0]
  const monthsToAdd = toNumber(args[1])

  let dateObj: Date
  if (dateInput instanceof Date) {
    dateObj = new Date(dateInput.getTime())
  } else {
    dateObj = new Date(dateInput)
    if (isNaN(dateObj.getTime())) {
      throw new Error('Invalid date value for addMonths')
    }
  }
  dateObj.setMonth(dateObj.getMonth() + monthsToAdd)
  return dateObj
}

export function funcAddYears(args: any[]): Date {
  if (args.length !== 2) throw new Error('addYears requires 2 arguments')
  const dateInput = args[0]
  const yearsToAdd = toNumber(args[1])

  let dateObj: Date
  if (dateInput instanceof Date) {
    dateObj = new Date(dateInput.getTime())
  } else {
    dateObj = new Date(dateInput)
    if (isNaN(dateObj.getTime())) {
      throw new Error('Invalid date value for addYears')
    }
  }
  dateObj.setFullYear(dateObj.getFullYear() + yearsToAdd)
  return dateObj
}

export function funcDiffDays(args: any[]): number {
  if (args.length !== 2) throw new Error('diffDays requires exactly 2 arguments')
  const date1 = new Date(args[0])
  const date2 = new Date(args[1])
  if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
    throw new Error('Invalid date values for diffDays')
  }
  const diffTime = Math.abs(date2.getTime() - date1.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export function funcStartOfDay(args: any[]): Date {
  if (args.length !== 1) throw new Error('startOfDay requires exactly 1 argument')
  const dateObj = new Date(args[0])
  if (isNaN(dateObj.getTime())) {
    throw new Error('Invalid date value for startOfDay')
  }
  dateObj.setHours(0, 0, 0, 0)
  return dateObj
}

export function funcEndOfDay(args: any[]): Date {
  if (args.length !== 1) throw new Error('endOfDay requires exactly 1 argument')
  const dateObj = new Date(args[0])
  if (isNaN(dateObj.getTime())) {
    throw new Error('Invalid date value for endOfDay')
  }
  dateObj.setHours(23, 59, 59, 999)
  return dateObj
}

export function funcIsAfter(args: any[]): boolean {
  if (args.length !== 2) throw new Error('isAfter requires exactly 2 arguments')
  const date1 = new Date(args[0])
  const date2 = new Date(args[1])
  if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
    throw new Error('Invalid date values for isAfter')
  }
  return date1.getTime() > date2.getTime()
}

export function funcIsBefore(args: any[]): boolean {
  if (args.length !== 2) throw new Error('isBefore requires exactly 2 arguments')
  const date1 = new Date(args[0])
  const date2 = new Date(args[1])
  if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
    throw new Error('Invalid date values for isBefore')
  }
  return date1.getTime() < date2.getTime()
}

// Utility Functions
export function funcIsEmpty(args: any[]): boolean {
  if (args.length !== 1) throw new Error('isEmpty requires exactly 1 argument')
  const value = args[0]
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  if (typeof value === 'number') return value === 0
  if (typeof value === 'boolean') return !value
  return false
}

export function funcIsNull(args: any[]): boolean {
  if (args.length !== 1) throw new Error('isNull requires exactly 1 argument')
  return args[0] === null
}

export function funcIsUndefined(args: any[]): boolean {
  if (args.length !== 1) throw new Error('isUndefined requires exactly 1 argument')
  return args[0] === undefined
}

export function funcTypeOf(args: any[]): string {
  if (args.length !== 1) throw new Error('typeOf requires exactly 1 argument')
  const value = args[0]
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (value instanceof Date) return 'date'
  return typeof value
}

// String matching functions
export function funcMatches(args: any[]): boolean {
  if (args.length !== 2) throw new Error('matches requires exactly 2 arguments')
  const str = String(args[0])
  const pattern = String(args[1])
  try {
    const regex = new RegExp(pattern)
    return regex.test(str)
  } catch (e) {
    throw new Error('Invalid regular expression pattern')
  }
}

export function funcExtract(args: any[]): string | null {
  if (args.length !== 2) throw new Error('extract requires exactly 2 arguments')
  const str = String(args[0])
  const pattern = String(args[1])
  try {
    const regex = new RegExp(pattern)
    const match = str.match(regex)
    return match ? match[0] : null
  } catch (e) {
    throw new Error('Invalid regular expression pattern')
  }
}