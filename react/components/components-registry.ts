import type React from 'react'
import { FieldType } from '../core'

import ConditionField from './fields/base-conditions-field'
import CheckboxFieldComponent from './fields/checkbox-field'
import CodeField from './fields/code-field'
import CodeIDEField from './fields/code-ide-field'
import EnhancedConditionField from './fields/condition-field'
import CustomFieldComponent from './fields/custom-field'
import DateFieldComponent from './fields/date-field'
import MapFieldComponent from './fields/map-field'
import MultiSelectFieldComponent from './fields/multiselect-field'
import NumberFieldComponent from './fields/number-field'
import SelectFieldComponent from './fields/select-field'
import TextFieldComponent from './fields/text-field'
import TextareaFieldComponent from './fields/textarea-field'

export class ComponentRegistry {
  private components: Map<string, React.ComponentType<any>>

  constructor() {
    this.components = new Map()

    // Register default components
    this.registerDefaults()
  }

  private registerDefaults() {
    // Register all the default field components
    this.register(FieldType.Text, TextFieldComponent)
    this.register(FieldType.Textarea, TextareaFieldComponent)
    this.register(FieldType.Email, TextFieldComponent)
    this.register(FieldType.Password, TextFieldComponent)
    this.register(FieldType.Number, NumberFieldComponent)
    this.register(FieldType.Select, SelectFieldComponent)
    this.register(FieldType.MultiSelect, MultiSelectFieldComponent)
    this.register(FieldType.Checkbox, CheckboxFieldComponent)
    this.register(FieldType.Radio, CheckboxFieldComponent)
    this.register(FieldType.Date, DateFieldComponent)
    this.register(FieldType.Custom, CustomFieldComponent)
    this.register('map', MapFieldComponent)
    this.register('keyvalue', MapFieldComponent)
    this.register('code-ide', CodeIDEField)
    this.register('code', CodeField)
    this.register('condition', ConditionField)
    this.register('enhanced_condition', EnhancedConditionField)
  }

  register(type: string, component: React.ComponentType<any>): void {
    this.components.set(type, component)
  }

  get(type: string): React.ComponentType<any> | undefined {
    return this.components.get(type)
  }
}
