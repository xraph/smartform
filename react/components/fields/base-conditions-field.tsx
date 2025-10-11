import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  Braces,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Plus,
  Trash2,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'
import type { Condition, Field } from '../../core'
import { ConditionType } from '../../core'
import { useSmartForm } from '../context'
import { AutosuggestTemplateInput } from './autosuggest-template-input'

interface ConditionsFieldProps {
  field: Field
  path: string
  formField: any
}

const operatorLabels: Record<string, string> = {
  eq: 'equals',
  neq: 'not equals',
  gt: 'greater than',
  gte: 'greater than or equal',
  lt: 'less than',
  lte: 'less than or equal',
  contains: 'contains',
  startsWith: 'starts with',
  endsWith: 'ends with',
}

const conditionTypeLabels: Record<ConditionType, string> = {
  [ConditionType.Simple]: 'Simple',
  [ConditionType.And]: 'AND Group',
  [ConditionType.Or]: 'OR Group',
  [ConditionType.Not]: 'NOT',
  [ConditionType.Exists]: 'Field Exists',
  [ConditionType.Expression]: 'Expression',
}

const ConditionsField: React.FC<ConditionsFieldProps> = ({
  field,
  formField,
}) => {
  const { isFieldEnabled, templateEngine } = useSmartForm()
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(['root']),
  )

  const disabled = !isFieldEnabled(field)

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }
  const conditions = formField.value as Condition | undefined

  const updateConditions = (newConditions: Condition | undefined) => {
    formField.onChange(newConditions)
  }

  return (
    <div className="space-y-2">
      <ConditionBuilder
        condition={conditions}
        onChange={updateConditions}
        disabled={disabled}
        expandedGroups={expandedGroups}
        onToggleGroup={toggleGroup}
        templateEngine={templateEngine}
        groupId="root"
      />
    </div>
  )
}

interface ConditionBuilderProps {
  condition?: Condition
  onChange: (condition: Condition | undefined) => void
  disabled?: boolean
  expandedGroups: Set<string>
  onToggleGroup: (groupId: string) => void
  templateEngine: any
  groupId: string
  depth?: number
}

const ConditionBuilder: React.FC<ConditionBuilderProps> = ({
  condition,
  onChange,
  disabled = false,
  expandedGroups,
  onToggleGroup,
  templateEngine,
  groupId,
  depth = 0,
}) => {
  const isExpanded = expandedGroups.has(groupId)

  const handleTypeChange = (type: ConditionType) => {
    switch (type) {
      case ConditionType.Simple:
        onChange({
          type: ConditionType.Simple,
          field: '',
          operator: 'eq',
          value: '',
        })
        break
      case ConditionType.And:
      case ConditionType.Or:
        onChange({
          type,
          conditions: [],
        })
        break
      case ConditionType.Not:
        onChange({
          type: ConditionType.Not,
          conditions: [],
        })
        break
      case ConditionType.Exists:
        onChange({
          type: ConditionType.Exists,
          field: '',
        })
        break
      case ConditionType.Expression:
        onChange({
          type: ConditionType.Expression,
          expression: '',
        })
        break
      default:
        break
    }
  }

  const addCondition = () => {
    if (
      !condition ||
      (condition.type !== ConditionType.And &&
        condition.type !== ConditionType.Or &&
        condition.type !== ConditionType.Not)
    ) {
      return
    }

    const newCondition: Condition = {
      type: ConditionType.Simple,
      field: '',
      operator: 'eq',
      value: '',
    }

    onChange({
      ...condition,
      conditions: [...(condition.conditions || []), newCondition],
    })
  }

  const addNestedGroup = (type: ConditionType.And | ConditionType.Or) => {
    if (
      !condition ||
      (condition.type !== ConditionType.And &&
        condition.type !== ConditionType.Or)
    ) {
      return
    }

    const newGroup: Condition = {
      type,
      conditions: [],
    }

    onChange({
      ...condition,
      conditions: [...(condition.conditions || []), newGroup],
    })
  }

  const updateSubCondition = (
    index: number,
    newCondition: Condition | undefined,
  ) => {
    if (!condition || !condition.conditions) return

    if (newCondition === undefined) {
      // Remove condition
      onChange({
        ...condition,
        conditions: condition.conditions.filter((_, i) => i !== index),
      })
    } else {
      // Update condition
      const newConditions = [...condition.conditions]
      newConditions[index] = newCondition
      onChange({
        ...condition,
        conditions: newConditions,
      })
    }
  }

  if (!condition) {
    return (
      <Card className="p-4 shadow-none">
        <div className="flex items-center gap-2">
          <Select
            value=""
            onValueChange={value => handleTypeChange(value as ConditionType)}
            disabled={disabled}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select condition type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(conditionTypeLabels).map(([type, label]) => (
                <SelectItem key={type} value={type}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChange(undefined)}
            disabled={disabled}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    )
  }

  // Common header for all condition types with type switcher
  const renderHeader = () => {
    const showTypeSwitcher = depth > 0 || condition.type !== ConditionType.And

    return (
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {(condition.type === ConditionType.And ||
            condition.type === ConditionType.Or) && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onToggleGroup(groupId)}
              disabled={disabled}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )}

          <Badge
            variant={
              condition.type === ConditionType.And
                ? 'default'
                : condition.type === ConditionType.Or
                  ? 'secondary'
                  : condition.type === ConditionType.Not
                    ? 'destructive'
                    : 'outline'
            }
          >
            {conditionTypeLabels[condition.type]}
          </Badge>

          {(condition.type === ConditionType.And ||
            condition.type === ConditionType.Or) && (
            <span className="text-muted-foreground text-sm">
              ({condition.conditions?.length || 0} conditions)
            </span>
          )}

          {showTypeSwitcher && (
            <Select
              value={condition.type}
              onValueChange={value => handleTypeChange(value as ConditionType)}
              disabled={disabled}
            >
              <SelectTrigger className="h-8 w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(conditionTypeLabels).map(([type, label]) => (
                  <SelectItem key={type} value={type}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex items-center gap-2">
          {(condition.type === ConditionType.And ||
            condition.type === ConditionType.Or) && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={addCondition}
                disabled={disabled}
              >
                <Plus className="mr-1 h-4 w-4" />
                <span className="@min-lg:visible hidden">Add Condition</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  addNestedGroup(
                    condition.type === ConditionType.And
                      ? ConditionType.Or
                      : ConditionType.And,
                  )
                }
                disabled={disabled}
              >
                <GitBranch className="mr-1 h-4 w-4" />
                <span className="@min-lg:visible hidden">
                  Add {condition.type === ConditionType.And ? 'OR' : 'AND'}{' '}
                  Group
                </span>
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChange(undefined)}
            disabled={disabled}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  // Render based on condition type
  switch (condition.type) {
    case ConditionType.Simple:
      return (
        <SimpleConditionEditor
          condition={condition}
          onChange={onChange}
          onChangeType={handleTypeChange}
          disabled={disabled}
          templateEngine={templateEngine}
          depth={depth}
        />
      )

    case ConditionType.And:
    case ConditionType.Or:
      return (
        <Card className={cn('p-4 shadow-none', depth > 0 && 'ml-4')}>
          <div className="space-y-2">
            {renderHeader()}

            {isExpanded && (
              <div className="mt-2 space-y-2">
                {condition.conditions && condition.conditions.length > 0 ? (
                  <>
                    {/* Use for...of instead of forEach/map */}
                    {(() => {
                      const elements = []
                      let index = 0
                      for (const subCondition of condition.conditions) {
                        const currentIndex = index
                        elements.push(
                          <ConditionBuilder
                            key={currentIndex}
                            condition={subCondition}
                            onChange={newCond =>
                              updateSubCondition(currentIndex, newCond)
                            }
                            disabled={disabled}
                            expandedGroups={expandedGroups}
                            onToggleGroup={onToggleGroup}
                            templateEngine={templateEngine}
                            groupId={`${groupId}-${currentIndex}`}
                            depth={depth + 1}
                          />,
                        )
                        index++
                      }
                      return elements
                    })()}
                  </>
                ) : (
                  <div className="py-4 text-center text-muted-foreground">
                    No conditions added yet
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      )

    case ConditionType.Not:
      return (
        <Card className={cn('p-4 shadow-none', depth > 0 && 'ml-4')}>
          <div className="space-y-2">
            {renderHeader()}
            {condition.conditions?.[0] ? (
              <ConditionBuilder
                condition={condition.conditions[0]}
                onChange={newCond => {
                  if (newCond) {
                    onChange({ ...condition, conditions: [newCond] })
                  } else {
                    onChange({ ...condition, conditions: [] })
                  }
                }}
                disabled={disabled}
                expandedGroups={expandedGroups}
                onToggleGroup={onToggleGroup}
                templateEngine={templateEngine}
                groupId={`${groupId}-not`}
                depth={depth + 1}
              />
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onChange({
                    ...condition,
                    conditions: [
                      {
                        type: ConditionType.Simple,
                        field: '',
                        operator: 'eq',
                        value: '',
                      },
                    ],
                  })
                }}
                disabled={disabled}
              >
                <Plus className="mr-1 h-4 w-4" />
                Add Condition
              </Button>
            )}
          </div>
        </Card>
      )

    case ConditionType.Exists:
      return (
        <Card className={cn('p-4 shadow-none', depth > 0 && 'ml-4')}>
          <div className="space-y-2">
            {renderHeader()}
            <div className="flex items-center gap-2">
              <AutosuggestTemplateInput
                value={condition.field || ''}
                onChange={value => onChange({ ...condition, field: value })}
                templateEngine={templateEngine}
                disabled={disabled}
                placeholder="Enter field path..."
                className="flex-1"
              />
            </div>
          </div>
        </Card>
      )

    case ConditionType.Expression:
      return (
        <Card className={cn('p-4 shadow-none', depth > 0 && 'ml-4')}>
          <div className="space-y-2">
            {renderHeader()}
            <AutosuggestTemplateInput
              size="xs"
              value={condition.expression || ''}
              onChange={value => onChange({ ...condition, expression: value })}
              templateEngine={templateEngine}
              disabled={disabled}
              placeholder="Enter JavaScript expression..."
              className="font-mono text-sm"
            />
          </div>
        </Card>
      )

    default:
      return null
  }
}

interface SimpleConditionEditorProps {
  condition: Condition
  onChange: (condition: Condition | undefined) => void
  onChangeType: (type: ConditionType) => void
  disabled?: boolean
  templateEngine: any
  depth: number
}

const SimpleConditionEditor: React.FC<SimpleConditionEditorProps> = ({
  condition,
  onChange,
  onChangeType,
  disabled = false,
  templateEngine,
  depth,
}) => {
  // All operators available since we don't know field types
  const operators = [
    'eq',
    'neq',
    'contains',
    'startsWith',
    'endsWith',
    'gt',
    'gte',
    'lt',
    'lte',
  ]

  const [fieldMode, setFieldMode] = useState<'static' | 'template'>(
    typeof condition.field === 'string' && condition.field.includes('${')
      ? 'template'
      : 'static',
  )
  const [valueMode, setValueMode] = useState<'static' | 'template'>(
    typeof condition.value === 'string' && condition.value.includes('${')
      ? 'template'
      : 'static',
  )

  return (
    <Card className={cn('!shadow-none p-4', depth > 0 && 'ml-4')}>
      <div className="space-y-3">
        {/* Type switcher for simple conditions */}
        <div className="flex items-center justify-between">
          <Select
            value={condition.type}
            onValueChange={value => onChangeType(value as ConditionType)}
            disabled={disabled}
          >
            <SelectTrigger className="h-8 w-[130px]">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {Object.entries(conditionTypeLabels).map(([type, label]) => (
                <SelectItem key={type} value={type}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChange(undefined)}
            disabled={disabled}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Field, operator, value row */}
        <div className="grid grid-cols-12 items-center gap-2">
          <div className="col-span-4">
            {fieldMode === 'template' ? (
              <AutosuggestTemplateInput
                value={String(condition.field || '')}
                onChange={value => onChange({ ...condition, field: value })}
                templateEngine={templateEngine}
                disabled={disabled}
                placeholder="Enter field path..."
                className="h-10"
                endContent={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      setFieldMode('static')
                      const match = /^\${(.*)}$/.exec(
                        String(condition.field || ''),
                      )
                      if (match) {
                        onChange({ ...condition, field: match[1] || '' })
                      }
                    }}
                    disabled={disabled}
                  >
                    <Braces className="h-4 w-4" />
                  </Button>
                }
              />
            ) : (
              <div className="relative">
                <Input
                  value={String(condition.field || '')}
                  onChange={e =>
                    onChange({ ...condition, field: e.target.value })
                  }
                  disabled={disabled}
                  placeholder="Enter field path..."
                  className="pr-10"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => {
                    setFieldMode('template')
                    onChange({
                      ...condition,
                      field: `\${${condition.field || ''}}`,
                    })
                  }}
                  disabled={disabled}
                  className="-translate-y-1/2 absolute top-1/2 right-1"
                >
                  <Braces className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="col-span-3">
            <Select
              value={condition.operator || 'eq'}
              onValueChange={value =>
                onChange({ ...condition, operator: value })
              }
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(() => {
                  const items = []
                  for (const op of operators) {
                    items.push(
                      <SelectItem key={op} value={op}>
                        {operatorLabels[op] || op}
                      </SelectItem>,
                    )
                  }
                  return items
                })()}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-5">
            {valueMode === 'template' ? (
              <AutosuggestTemplateInput
                value={String(condition.value || '')}
                onChange={value => onChange({ ...condition, value })}
                templateEngine={templateEngine}
                disabled={disabled}
                placeholder="Enter value or expression..."
                className="h-10"
                endContent={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      setValueMode('static')
                      const match = /^\${(.*)}$/.exec(
                        String(condition.value || ''),
                      )
                      if (match) {
                        onChange({ ...condition, value: match[1] || '' })
                      }
                    }}
                    disabled={disabled}
                  >
                    <Braces className="h-4 w-4" />
                  </Button>
                }
              />
            ) : (
              <div className="relative">
                <Input
                  value={String(condition.value || '')}
                  onChange={e =>
                    onChange({ ...condition, value: e.target.value })
                  }
                  disabled={disabled}
                  placeholder="Enter value..."
                  className="pr-10"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => {
                    setValueMode('template')
                    onChange({
                      ...condition,
                      value: `\${${condition.value || ''}}`,
                    })
                  }}
                  disabled={disabled}
                  className="-translate-y-1/2 absolute top-1/2 right-1"
                >
                  <Braces className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

export default ConditionsField
