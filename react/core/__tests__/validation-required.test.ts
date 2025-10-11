import { buildValidationSchema } from '../validation'
import { FormType } from '../types'
import { TemplateEngine } from '../../template-engine'

describe('core/validation required', () => {
  it('enforces required when field.required=true without explicit rule', () => {
    const schema = {
      id: 'form1',
      title: 'Test',
      type: FormType.Regular,
      fields: [
        {
          id: 'name',
          type: 'text',
          label: 'Name',
          required: true,
          order: 0,
        },
      ],
    }

    const engine = new TemplateEngine()
    const zodSchema = buildValidationSchema(schema as any, engine, () => ({}))

    const res = zodSchema.safeParse({ name: '' })
    expect(res.success).toBe(false)
    if (!res.success) {
      const msgs = res.error.errors.map(e => e.message)
      expect(msgs.some(m => m.toLowerCase().includes('required'))).toBe(true)
    }
  })

  it('respects ValidationType.Required message when provided', () => {
    const schema = {
      id: 'form2',
      title: 'Test',
      type: FormType.Regular,
      fields: [
        {
          id: 'email',
          type: 'email',
          label: 'Email',
          required: false,
          validationRules: [
            { type: 'required', message: 'Email is required' },
          ],
          order: 0,
        },
      ],
    }
    const engine = new TemplateEngine()
    const zodSchema = buildValidationSchema(schema as any, engine, () => ({}))
    const res = zodSchema.safeParse({ email: '' })
    expect(res.success).toBe(false)
    if (!res.success) {
      const msgs = res.error.errors.map(e => e.message)
      expect(msgs.includes('Email is required')).toBe(true)
    }
  })
})