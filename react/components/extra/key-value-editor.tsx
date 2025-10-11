'use client'

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { GripVertical, PlusCircle, Trash2 } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { deepEqual } from '../../core'
import { TemplateModeWrapper } from '../fields/template-mode-wrapper'

type PropType = 'string' | 'number' | 'boolean' | 'json'

interface WorkflowProp {
  id: string
  key: string
  type: PropType
  value: string | number | boolean
}

const typeIcons = {
  string: 'Aa',
  number: '123',
  boolean: '0/1',
  json: '{ }',
}

interface SortablePropItemProps {
  prop: WorkflowProp
  showTypes: boolean
  updatePropKey: (id: string, newKey: string) => void
  updatePropType: (id: string, newType: PropType) => void
  updatePropValue: (id: string, newValue: string | number | boolean) => void
  removeProp: (id: string) => void
  parentPath: string // RHF field path, for TemplateModeWrapper
  disabled?: boolean
}

function SortablePropItem({
  prop,
  showTypes,
  updatePropKey,
  updatePropType,
  updatePropValue,
  removeProp,
  parentPath,
  disabled,
}: SortablePropItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prop.id })

  // Path for TemplateModeWrapper: RHF Path + current item's key or ID
  const templateWrapperPath = `${parentPath}.${prop.key || prop.id}`

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
    position: isDragging ? 'relative' : 'static',
    backgroundColor: isDragging ? 'var(--slate-100)' : undefined,
  } as React.CSSProperties

  const renderValueInput = () => {
    switch (prop.type) {
      case 'string':
        return (
          <Input
            placeholder="Value"
            value={prop.value as string}
            onChange={e => updatePropValue(prop.id, e.target.value)}
            className="flex-1"
            disabled={disabled}
          />
        )
      case 'number':
        return (
          <Input
            type="number"
            placeholder="0"
            value={prop.value as number}
            onChange={e =>
              updatePropValue(
                prop.id,
                e.target.value === '' ? '' : Number(e.target.value),
              )
            }
            className="flex-1"
            disabled={disabled}
          />
        )
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={Boolean(prop.value)}
              onCheckedChange={checked => updatePropValue(prop.id, checked)}
              id={`switch-${prop.id}`} // Switch needs a unique ID for its label
              disabled={disabled}
            />
            <Label
              htmlFor={`switch-${prop.id}`}
              className="text-muted-foreground text-sm"
            >
              {Boolean(prop.value) ? 'Enabled' : 'Disabled'}
            </Label>
          </div>
        )
      case 'json':
        return (
          <div className="flex-1">
            <Textarea
              className="font-mono text-sm"
              placeholder="{}"
              value={prop.value as string}
              onChange={e => updatePropValue(prop.id, e.target.value)}
              disabled={disabled}
            />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 transition-colors hover:bg-slate-50 ${
        isDragging ? 'rounded-md shadow-md' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="mt-2.5 cursor-grab text-slate-400 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <div className="flex gap-3 sm:flex-col md:flex-row">
            <div className="flex-1">
              <Input
                id={`key-${prop.id}`}
                placeholder="property_name"
                value={prop.key}
                onChange={e => updatePropKey(prop.id, e.target.value)}
                className="font-medium"
                disabled={disabled}
              />
            </div>

            {showTypes && (
              <div className="w-full sm:w-1/5">
                {/* Removed Label for Type as it's clear from context */}
                <Select
                  value={prop.type}
                  onValueChange={value =>
                    updatePropType(prop.id, value as PropType)
                  }
                  disabled={disabled}
                >
                  <SelectTrigger id={`type-${prop.id}`}>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">
                      <span className="flex items-center">
                        <Badge variant="outline" className="mr-2 font-mono">
                          {typeIcons.string}
                        </Badge>
                        String
                      </span>
                    </SelectItem>
                    <SelectItem value="number">
                      <span className="flex items-center">
                        <Badge variant="outline" className="mr-2 font-mono">
                          {typeIcons.number}
                        </Badge>
                        Number
                      </span>
                    </SelectItem>
                    <SelectItem value="boolean">
                      <span className="flex items-center">
                        <Badge variant="outline" className="mr-2 font-mono">
                          {typeIcons.boolean}
                        </Badge>
                        Boolean
                      </span>
                    </SelectItem>
                    <SelectItem value="json">
                      <span className="flex items-center">
                        <Badge variant="outline" className="mr-2 font-mono">
                          {typeIcons.json}
                        </Badge>
                        JSON
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex flex-1 items-center">
              <div className="block flex-1 items-center justify-between">
                <TemplateModeWrapper
                  value={prop.value}
                  onChange={newValue => updatePropValue(prop.id, newValue)}
                  onBlur={() => {
                    /* Individual field blur, RHF handles main component blur */
                  }}
                  path={templateWrapperPath}
                  disabled={disabled}
                >
                  {renderValueInput()}
                </TemplateModeWrapper>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeProp(prop.id)}
                className="ml-2 h-5 w-5 p-0 text-slate-400 hover:bg-destructive/10 hover:text-destructive"
                disabled={disabled}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="sr-only">Remove</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface KeyValueEditorProps {
  value: Record<string, any>
  onChange: (value: Record<string, any>) => void
  onBlur?: () => void
  disabled?: boolean
  smartFormFieldPath: string
  showTypes?: boolean
}

function workflowPropsToObject(items: WorkflowProp[]): Record<string, any> {
  return items.reduce(
    (acc, { key, value, type }) => {
      if (key.trim()) {
        if (type === 'json') {
          try {
            acc[key] = JSON.parse(value as string)
          } catch {
            acc[key] = value // Store as string if invalid JSON
          }
        } else if (type === 'number') {
          // Ensure that if value is an empty string for a number type, it's handled appropriately.
          // Number('') is 0, which might be intended. If not, an empty string could mean 'no value'.
          // For RHF, sending `undefined` or `null` might be better for optional numbers if empty.
          // However, type 'number' inputs often default to 0 if empty then blurred.
          if (value === '') {
            acc[key] = undefined // Or null, depending on how backend/validation handles it
          } else {
            const num = Number(value)
            acc[key] = isNaN(num) ? String(value) : num // If NaN, send string for validation to catch
          }
        } else {
          acc[key] = value
        }
      }
      return acc
    },
    {} as Record<string, any>,
  )
}

export default function KeyValueEditor({
  value,
  onChange,
  onBlur,
  disabled,
  smartFormFieldPath,
  showTypes = true,
}: KeyValueEditorProps) {
  const [items, setItems] = useState<WorkflowProp[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const internalAsObject = workflowPropsToObject(items)
    if (!deepEqual(value, internalAsObject)) {
      const newWorkflowProps = Object.entries(value || {}).map(([k, v]) => {
        const existingItem = items.find(item => item.key === k)
        const id = existingItem
          ? existingItem.id
          : `${Date.now().toString()}-${k}-${Math.random()}`

        let type: PropType = 'string'
        let val: string | number | boolean = ''

        if (typeof v === 'string') {
          type = 'string'
          val = v
        } else if (typeof v === 'number') {
          type = 'number'
          val = v
        } else if (typeof v === 'boolean') {
          type = 'boolean'
          val = v
        } else if (v !== null && v !== undefined) {
          try {
            val = JSON.stringify(v, null, 2) // Pretty print for Textarea
            type = 'json'
          } catch {
            val = String(v)
            type = 'string'
          }
        }
        return { id, key: k, type, value: val }
      })
      setItems(newWorkflowProps)
    }
  }, [value]) // `items` is intentionally not in the dependency array

  const triggerOnChange = (updatedItems: WorkflowProp[]) => {
    const newObjectValue = workflowPropsToObject(updatedItems)
    onChange(newObjectValue)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setItems(currentItems => {
        const oldIndex = currentItems.findIndex(item => item.id === active.id)
        const newIndex = currentItems.findIndex(item => item.id === over.id)
        const newArray = arrayMove(currentItems, oldIndex, newIndex)
        triggerOnChange(newArray)
        return newArray
      })
    }
  }

  const addProp = () => {
    const newId = Date.now().toString() + '-' + Math.random() // Ensure more unique ID
    const newItems = [
      ...items,
      { id: newId, key: '', type: 'string', value: '' },
    ] as WorkflowProp[]
    setItems(newItems)
    triggerOnChange(newItems)
    setError(null)
  }

  const updatePropKey = (id: string, newKey: string) => {
    let duplicateFound = false
    const tempItems = items.map(prop => {
      if (prop.id === id) {
        return { ...prop, key: newKey }
      }
      return prop
    }) as WorkflowProp[]

    // Check for duplicate keys against the newKey being set
    const duplicates = tempItems.filter(
      p => p.key === newKey && p.key.trim() !== '',
    )
    if (duplicates.length > 1) {
      duplicateFound = true
    }

    if (duplicateFound) {
      setError(`Duplicate property key: "${newKey}"`)
    } else {
      setError(null)
    }
    setItems(tempItems)
    triggerOnChange(tempItems)
  }

  const updatePropType = (id: string, newType: PropType) => {
    const newItems = items.map(prop => {
      if (prop.id === id) {
        let newValue: string | number | boolean = ''
        const currentValue = prop.value

        switch (newType) {
          case 'string':
            newValue = String(currentValue)
            break
          case 'number':
            newValue =
              typeof currentValue === 'number'
                ? currentValue
                : currentValue === '' // Handle empty string for number
                  ? ''
                  : isNaN(Number(currentValue))
                    ? String(currentValue) // Keep original string if conversion fails, let validation handle
                    : Number(currentValue)
            break
          case 'boolean':
            if (
              typeof currentValue === 'string' &&
              (currentValue.toLowerCase() === 'true' ||
                currentValue.toLowerCase() === 'false')
            ) {
              newValue = currentValue.toLowerCase() === 'true'
            } else {
              newValue = Boolean(currentValue)
            }
            break
          case 'json':
            if (typeof currentValue === 'object' && currentValue !== null) {
              try {
                newValue = JSON.stringify(currentValue, null, 2)
              } catch {
                newValue = '{}'
              }
            } else if (typeof currentValue === 'string') {
              try {
                JSON.parse(currentValue)
                newValue = currentValue
              } catch {
                newValue =
                  (currentValue.trim().startsWith('{') &&
                    currentValue.trim().endsWith('}')) ||
                  (currentValue.trim().startsWith('[') &&
                    currentValue.trim().endsWith(']'))
                    ? currentValue
                    : '{}'
              }
            } else if (currentValue === null) newValue = 'null'
            else if (
              typeof currentValue === 'boolean' ||
              typeof currentValue === 'number'
            )
              newValue = String(currentValue)
            else newValue = '{}'
            break
        }
        return { ...prop, type: newType, value: newValue }
      }
      return prop
    })
    setItems(newItems)
    triggerOnChange(newItems)
    setError(null)
  }

  const updatePropValue = (id: string, newValue: string | number | boolean) => {
    const newItems = items.map(prop => {
      if (prop.id === id) {
        // If type is number and value becomes empty string, keep it as empty string
        // RHF and validation will handle if '' is acceptable for a number
        if (prop.type === 'number' && newValue === '') {
          return { ...prop, value: '' }
        }
        return { ...prop, value: newValue }
      }
      return prop
    })
    setItems(newItems)
    triggerOnChange(newItems)
  }

  const removeProp = (id: string) => {
    const newItems = items.filter(prop => prop.id !== id)
    // Check for duplicates again in case removing one resolves an error
    const keys = newItems.map(p => p.key)
    const remainingDuplicates = keys.some(
      (key, index) => key.trim() !== '' && keys.indexOf(key) !== index,
    )
    if (!remainingDuplicates) {
      setError(null)
    }

    setItems(newItems)
    triggerOnChange(newItems)
  }

  const handleBlurEvent = () => {
    if (onBlur) {
      onBlur()
    }
  }

  return (
    <Card
      className="w-full border-slate-200 shadow-none"
      onBlur={handleBlurEvent}
    >
      <CardContent className="p-0">
        {error && (
          <div className="m-4 rounded-md border border-destructive/20 bg-destructive/10 p-3 text-destructive text-sm">
            {error}
          </div>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map(prop => prop.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="divide-y">
              {items.map(prop => (
                <SortablePropItem
                  key={prop.id}
                  prop={prop}
                  showTypes={showTypes}
                  updatePropKey={updatePropKey}
                  updatePropType={updatePropType}
                  updatePropValue={updatePropValue}
                  removeProp={removeProp}
                  disabled={disabled}
                  parentPath={smartFormFieldPath}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <div className="border-t p-4">
          <Button
            variant="outline"
            size="sm"
            className="border-slate-300 border-dashed text-slate-600 hover:border-slate-400"
            onClick={addProp}
            disabled={disabled}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Add property
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
