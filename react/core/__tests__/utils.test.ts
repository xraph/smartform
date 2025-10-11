import { deepEqual, getValueByPath, isEmpty, isFieldEmpty, isFileData } from '../utils'

describe('core/utils', () => {
  describe('isEmpty', () => {
    it('returns true for null/undefined', () => {
      expect(isEmpty(null)).toBe(true)
      expect(isEmpty(undefined)).toBe(true)
    })

    it('handles strings and arrays', () => {
      expect(isEmpty('')).toBe(true)
      expect(isEmpty('   ')).toBe(true)
      expect(isEmpty([])).toBe(true)
      expect(isEmpty(['x'])).toBe(false)
    })

    it('handles objects', () => {
      expect(isEmpty({})).toBe(true)
      expect(isEmpty({ a: 1 })).toBe(false)
    })
  })

  describe('isFieldEmpty', () => {
    it('detects empty values per field type', () => {
      expect(isFieldEmpty('', 'text')).toBe(true)
      expect(isFieldEmpty('   ', 'text')).toBe(true)
      expect(isFieldEmpty([], 'multiselect')).toBe(true)
      expect(isFieldEmpty({}, 'object')).toBe(true)
      expect(isFieldEmpty(false, 'checkbox')).toBe(true)
      expect(isFieldEmpty(0, 'number')).toBe(true)
      expect(isFieldEmpty('value', 'text')).toBe(false)
      expect(isFieldEmpty(5, 'number')).toBe(false)
      expect(isFieldEmpty(true, 'checkbox')).toBe(false)
    })

    it('special-cases file field via isFileData', () => {
      const invalidFile = { fileName: '', url: '' }
      expect(isFieldEmpty(invalidFile, 'file')).toBe(true)

      const validFile = { fileName: 'doc.pdf', url: 'http://example.com/doc.pdf' }
      expect(isFileData(validFile)).toBe(true)
      expect(isFieldEmpty(validFile, 'file')).toBe(false)
    })
  })

  describe('getValueByPath', () => {
    const data = {
      user: { name: 'Alice', address: { city: 'Paris' } },
      items: [{ name: 'A' }, { name: 'B' }],
    }

    it('gets nested object values', () => {
      expect(getValueByPath(data, 'user.name')).toBe('Alice')
      expect(getValueByPath(data, 'user.address.city')).toBe('Paris')
    })

    it('handles array index access', () => {
      expect(getValueByPath(data, 'items[0].name')).toBe('A')
      expect(getValueByPath(data, 'items[1].name')).toBe('B')
    })

    it('returns undefined for invalid paths', () => {
      expect(getValueByPath(data, 'items[5].name')).toBeUndefined()
      expect(getValueByPath(data, 'user.age')).toBeUndefined()
    })
  })

  describe('deepEqual', () => {
    it('compares primitives and arrays', () => {
      expect(deepEqual(1, 1)).toBe(true)
      expect(deepEqual(1, 2)).toBe(false)
      expect(deepEqual(['a', 'b'], ['a', 'b'])).toBe(true)
      expect(deepEqual(['a', 'b'], ['a', 'c'])).toBe(false)
    })

    it('compares nested objects', () => {
      const a = { x: 1, y: { z: 2 } }
      const b = { x: 1, y: { z: 2 } }
      const c = { x: 1, y: { z: 3 } }
      expect(deepEqual(a, b)).toBe(true)
      expect(deepEqual(a, c)).toBe(false)
    })
  })
})