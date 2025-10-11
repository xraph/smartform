import { TemplateEngine } from '..'

describe('template-engine', () => {
  it('evaluates simple variable expression', async () => {
    const engine = new TemplateEngine()
    engine.getVariableRegistry().registerStandardFunctions()
    engine.getVariableRegistry().registerVariable('user', { name: 'Alice' })

    const result = await engine.evaluateExpression('${user.name}', {})
    expect(result).toBe('Alice')
  })

  it('supports null-coalescing and functions', async () => {
    const engine = new TemplateEngine()
    engine.getVariableRegistry().registerStandardFunctions()
    engine.getVariableRegistry().registerVariable('numbers', [1, 2, 3])

    const coalesce = await engine.evaluateExpression('${missing ?? "fallback"}', {})
    expect(coalesce).toBe('fallback')

    const length = await engine.evaluateExpression('${length(numbers)}', {})
    expect(length).toBe(3)
  })

  it('handles comparison operators mapped to functions', async () => {
    const engine = new TemplateEngine()
    engine.getVariableRegistry().registerStandardFunctions()
    engine.getVariableRegistry().registerVariable('a', 5)
    engine.getVariableRegistry().registerVariable('b', 3)

    const gt = await engine.evaluateExpression('${a > b}', {})
    expect(gt).toBe(true)

    const eq = await engine.evaluateExpression('${a == 5}', {})
    expect(eq).toBe(true)
  })
})