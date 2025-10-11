import { evaluateCondition } from '../conditions'
import { ConditionType } from '../types'

describe('core/conditions', () => {
  it('evaluates Simple eq/neq/gt/gte/lt/lte', () => {
    const state = { a: 5, b: 'hello', c: ['x', 'y'] }

    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'a', operator: 'eq', value: 5 }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'a', operator: 'neq', value: 3 }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'a', operator: 'gt', value: 3 }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'a', operator: 'gte', value: 5 }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'a', operator: 'lt', value: 10 }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'a', operator: 'lte', value: 5 }, state),
    ).toBe(true)

    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'b', operator: 'contains', value: 'ell' }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'b', operator: 'startsWith', value: 'he' }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'b', operator: 'endsWith', value: 'lo' }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Simple, field: 'c', operator: 'contains', value: 'x' }, state),
    ).toBe(true)
  })

  it('evaluates And/Or/Not', () => {
    const state = { a: 1, b: 2 }
    const cond = {
      type: ConditionType.And,
      conditions: [
        { type: ConditionType.Simple, field: 'a', operator: 'gte', value: 1 },
        { type: ConditionType.Simple, field: 'b', operator: 'lt', value: 3 },
      ],
    }
    expect(evaluateCondition(cond, state)).toBe(true)

    const orCond = {
      type: ConditionType.Or,
      conditions: [
        { type: ConditionType.Simple, field: 'a', operator: 'eq', value: 2 },
        { type: ConditionType.Simple, field: 'b', operator: 'eq', value: 2 },
      ],
    }
    expect(evaluateCondition(orCond, state)).toBe(true)

    const notCond = {
      type: ConditionType.Not,
      conditions: [{ type: ConditionType.Simple, field: 'a', operator: 'eq', value: 2 }],
    }
    expect(evaluateCondition(notCond, state)).toBe(true)
  })

  it('evaluates Exists for non-empty values', () => {
    const state = { user: { name: 'Alice' }, tags: [] }
    expect(
      evaluateCondition({ type: ConditionType.Exists, field: 'user.name' }, state),
    ).toBe(true)
    expect(
      evaluateCondition({ type: ConditionType.Exists, field: 'tags' }, state),
    ).toBe(false)
  })
})