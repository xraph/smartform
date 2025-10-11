import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Clipboard,
  Clock,
  Code,
  Copy,
  Eye,
  Plus,
  Shield,
  User,
  Zap,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'
import ConditionsField from '@/components/fields/base-conditions-field'
import type { Condition, Field } from '../../core'
import { ConditionType } from '../../core'
import { useSmartForm } from '../context'

interface EnhancedConditionsFieldProps {
  field: Field
  path: string
  formField: any
}

// Predefined condition templates for common workflow scenarios
const conditionTemplates = {
  timeBasedTriggers: [
    {
      name: 'Business Hours',
      icon: Clock,
      condition: {
        type: ConditionType.And,
        conditions: [
          {
            type: ConditionType.Simple,
            field: 'currentHour',
            operator: 'gte',
            value: 9,
          },
          {
            type: ConditionType.Simple,
            field: 'currentHour',
            operator: 'lt',
            value: 17,
          },
          {
            type: ConditionType.Simple,
            field: 'dayOfWeek',
            operator: 'neq',
            value: 'Saturday',
          },
          {
            type: ConditionType.Simple,
            field: 'dayOfWeek',
            operator: 'neq',
            value: 'Sunday',
          },
        ],
      },
    },
    {
      name: 'After Hours',
      icon: Clock,
      condition: {
        type: ConditionType.Or,
        conditions: [
          {
            type: ConditionType.Simple,
            field: 'currentHour',
            operator: 'lt',
            value: 9,
          },
          {
            type: ConditionType.Simple,
            field: 'currentHour',
            operator: 'gte',
            value: 17,
          },
        ],
      },
    },
  ],
  userBasedTriggers: [
    {
      name: 'VIP Customer',
      icon: User,
      condition: {
        type: ConditionType.Or,
        conditions: [
          {
            type: ConditionType.Simple,
            field: 'customer.tier',
            operator: 'eq',
            value: 'VIP',
          },
          {
            type: ConditionType.Simple,
            field: 'customer.totalSpent',
            operator: 'gt',
            value: 10000,
          },
        ],
      },
    },
    {
      name: 'New User',
      icon: User,
      condition: {
        type: ConditionType.And,
        conditions: [
          {
            type: ConditionType.Simple,
            field: 'user.signupDate',
            operator: 'gte',
            value: '${dateAdd(now(), -7, "days")}',
          },
          {
            type: ConditionType.Simple,
            field: 'user.orderCount',
            operator: 'eq',
            value: 0,
          },
        ],
      },
    },
  ],
  dataBasedTriggers: [
    {
      name: 'High Value Order',
      icon: Zap,
      condition: {
        type: ConditionType.Simple,
        field: 'order.total',
        operator: 'gt',
        value: 500,
      },
    },
    {
      name: 'Low Inventory',
      icon: Shield,
      condition: {
        type: ConditionType.Simple,
        field: 'inventory.quantity',
        operator: 'lt',
        value: 10,
      },
    },
    {
      name: 'Error Status',
      icon: Shield,
      condition: {
        type: ConditionType.Simple,
        field: 'status',
        operator: 'eq',
        value: 'error',
      },
    },
    {
      name: 'Contains Keyword',
      icon: Zap,
      condition: {
        type: ConditionType.Simple,
        field: 'message',
        operator: 'contains',
        value: 'urgent',
      },
    },
  ],
}

const EnhancedConditionsField: React.FC<EnhancedConditionsFieldProps> = ({
  field,
  path,
  formField,
}) => {
  const { isFieldEnabled } = useSmartForm()
  const [activeTab, setActiveTab] = useState<'visual' | 'json'>('visual')
  const [jsonError, setJsonError] = useState<string | null>(null)

  const disabled = !isFieldEnabled(field)

  const conditions = formField.value as Condition | undefined

  const updateConditions = (newConditions: Condition | undefined) => {
    formField.onChange(newConditions)
    setJsonError(null)
  }

  const handleJsonChange = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString)
      // Basic validation of condition structure
      if (parsed && typeof parsed === 'object' && 'type' in parsed) {
        updateConditions(parsed)
        setJsonError(null)
      } else {
        setJsonError('Invalid condition structure')
      }
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }

  const copyConditions = () => {
    if (conditions) {
      navigator.clipboard.writeText(JSON.stringify(conditions, null, 2))
    }
  }

  const pasteConditions = async () => {
    try {
      const text = await navigator.clipboard.readText()
      handleJsonChange(text)
    } catch (e) {
      setJsonError('Failed to paste from clipboard')
    }
  }

  const applyTemplate = (template: any) => {
    updateConditions(template.condition)
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={disabled}>
                <Plus className="mr-1 h-4 w-4" />
                Templates
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Time Based</DropdownMenuLabel>
              {conditionTemplates.timeBasedTriggers.map(template => (
                <DropdownMenuItem
                  key={template.name}
                  onClick={() => applyTemplate(template)}
                >
                  <template.icon className="mr-2 h-4 w-4" />
                  {template.name}
                </DropdownMenuItem>
              ))}

              <DropdownMenuSeparator />
              <DropdownMenuLabel>User Based</DropdownMenuLabel>
              {conditionTemplates.userBasedTriggers.map(template => (
                <DropdownMenuItem
                  key={template.name}
                  onClick={() => applyTemplate(template)}
                >
                  <template.icon className="mr-2 h-4 w-4" />
                  {template.name}
                </DropdownMenuItem>
              ))}

              <DropdownMenuSeparator />
              <DropdownMenuLabel>Data Based</DropdownMenuLabel>
              {conditionTemplates.dataBasedTriggers.map(template => (
                <DropdownMenuItem
                  key={template.name}
                  onClick={() => applyTemplate(template)}
                >
                  <template.icon className="mr-2 h-4 w-4" />
                  {template.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={copyConditions}
            disabled={disabled || !conditions}
          >
            <Copy className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={pasteConditions}
            disabled={disabled}
          >
            <Clipboard className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={v => setActiveTab(v as 'visual' | 'json')}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="visual" className="gap-2">
            <Eye className="h-4 w-4" />
            Visual Editor
          </TabsTrigger>
          <TabsTrigger value="json" className="gap-2">
            <Code className="h-4 w-4" />
            JSON Editor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="visual" className="mt-4">
          {/* The ConditionsField component now uses string inputs for field names */}
          <ConditionsField field={field} path={path} formField={formField} />
        </TabsContent>

        <TabsContent value="json" className="mt-4">
          <div className="space-y-2">
            <Textarea
              value={conditions ? JSON.stringify(conditions, null, 2) : ''}
              onChange={e => handleJsonChange(e.target.value)}
              disabled={disabled}
              placeholder='{\n  "type": "simple",\n  "field": "status",\n  "operator": "eq",\n  "value": "active"\n}'
              className="min-h-[200px] font-mono text-sm"
            />
            {jsonError && (
              <p className="text-destructive text-sm">{jsonError}</p>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {conditions && (
        <div className="mt-2 rounded-md bg-muted p-2">
          <p className="text-muted-foreground text-xs">
            <strong>Summary:</strong> {summarizeCondition(conditions)}
          </p>
        </div>
      )}
    </div>
  )
}

// Helper function to generate human-readable condition summary
function summarizeCondition(condition: Condition): string {
  switch (condition.type) {
    case ConditionType.Simple:
      return `${condition.field} ${condition.operator} ${condition.value}`
    case ConditionType.And:
      return `All of: ${condition.conditions?.length || 0} conditions`
    case ConditionType.Or:
      return `Any of: ${condition.conditions?.length || 0} conditions`
    case ConditionType.Not:
      return `Not: ${
        condition.conditions?.[0]
          ? summarizeCondition(condition.conditions[0])
          : 'empty'
      }`
    case ConditionType.Exists:
      return `${condition.field} exists`
    case ConditionType.Expression:
      return `Expression: ${condition.expression?.substring(0, 50)}...`
    default:
      return 'Unknown condition'
  }
}

export default EnhancedConditionsField
