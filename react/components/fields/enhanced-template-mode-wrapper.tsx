import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Braces, Code2, KeyRound, Type } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useSmartForm } from '../context'
import { AdvancedExpressionEditor } from '../expression-editor'
import { AutosuggestTemplateInput } from './autosuggest-template-input'

interface TemplateModeWrapperProps {
  children: React.ReactNode
  value: any
  onChange: (value: any) => void
  onBlur: () => void
  path: string
  useEndContent?: boolean
  disabled?: boolean
  advancedEditor?: boolean // New prop to choose editor type
}

export const TemplateModeWrapper: React.FC<TemplateModeWrapperProps> = ({
  children,
  value,
  onChange,
  onBlur,
  disabled = false,
  useEndContent = true,
  advancedEditor = true, // Default to advanced editor
}) => {
  const { templateEngine } = useSmartForm()
  const [mode, setMode] = useState<'normal' | 'template'>('normal')
  const [hasInvalidVariables, setHasInvalidVariables] = useState(false)
  const [editorType, setEditorType] = useState<'simple' | 'advanced'>(
    'advanced',
    // advancedEditor ? 'advanced' : 'simple',
  )

  // Auto-detect template mode based on value
  useEffect(() => {
    const isCurrentlyTemplate =
      typeof value === 'string' && value.includes('${') && value.includes('}')
    if (isCurrentlyTemplate) {
      setMode('template')
    }
  }, [value])

  // Validate template expressions
  useEffect(() => {
    if (mode === 'template' && typeof value === 'string') {
      let isInvalid = false
      if (value.includes('${')) {
        const expressions = new Set<string>()
        const variableRegex = /\${(.*?)}/g
        let match
        let lastRegexIndex = 0
        let hasPotentiallyMalformedTemplate = false

        while ((match = variableRegex.exec(value)) !== null) {
          // Check for unescaped '${' before this valid match
          if (value.substring(lastRegexIndex, match.index).includes('${')) {
            hasPotentiallyMalformedTemplate = true
            break
          }
          expressions.add(match[1].trim())
          lastRegexIndex = match.index + match[0].length
        }

        // Check for malformed templates
        if (hasPotentiallyMalformedTemplate) {
          isInvalid = true
        } else {
          // Check for remaining '${' after the last valid match
          if (value.substring(lastRegexIndex).includes('${')) {
            hasPotentiallyMalformedTemplate = true
          }

          // Check for empty expressions
          if (expressions.size === 0 && !/^\${\s*}$/.test(value.trim())) {
            hasPotentiallyMalformedTemplate = true
          }

          if (hasPotentiallyMalformedTemplate) {
            isInvalid = true
          } else {
            // Validate each expression
            for (const expr of expressions) {
              if (expr === '') continue

              // Extract root identifier
              const rootIdentifierMatch = expr.match(/^([a-zA-Z_][\w$_]*)/)
              const rootIdentifier = rootIdentifierMatch
                ? rootIdentifierMatch[0]
                : null

              if (rootIdentifier) {
                const registry = templateEngine.getVariableRegistry()
                const { found: varExists } =
                  registry.getVariable(rootIdentifier)
                const { found: funcExists } =
                  registry.getFunction(rootIdentifier)

                if (!varExists && !funcExists) {
                  isInvalid = true
                  break
                }
              } else {
                // Check if it's a valid literal
                const isLiteral =
                  /^(\d+\.?\d*|true|false|null|"[^"]*"|'[^']*')$/.test(
                    expr.trim(),
                  )
                if (!isLiteral) {
                  isInvalid = true
                  break
                }
              }
            }
          }
        }
      }
      setHasInvalidVariables(isInvalid)
    } else {
      setHasInvalidVariables(false)
    }
  }, [value, mode, templateEngine])

  const toggleModeOnClick = () => {
    const newMode = mode === 'normal' ? 'template' : 'normal'
    handleModeChange(newMode)
  }

  const toggleEditorType = () => {
    setEditorType(prev => (prev === 'simple' ? 'advanced' : 'simple'))
  }

  const handleModeChange = (newMode: 'normal' | 'template' | undefined) => {
    if (!newMode || newMode === mode) return

    if (newMode === 'template') {
      if (
        value === undefined ||
        value === null ||
        String(value).trim() === ''
      ) {
        onChange('${}')
      } else if (typeof value === 'string') {
        if (!value.startsWith('${') || !value.endsWith('}')) {
          onChange(`\${${value}}`)
        }
      } else {
        onChange(`\${${String(value)}}`)
      }
      setMode('template')
    } else {
      // Switching to 'normal'
      if (typeof value === 'string') {
        if (value === '${}') {
          onChange('')
        } else {
          const match = /^\${([\s\S]*)}$/.exec(value)
          if (match && match[1] !== undefined) {
            const innerContent = match[1].trim()
            // Attempt to revert simple expressions
            if (
              /^[a-zA-Z_][\w.[\]]*$/.test(innerContent) || // variable-like
              (!isNaN(Number(innerContent)) && innerContent.trim() !== '') || // number
              innerContent === 'true' ||
              innerContent === 'false' || // boolean
              innerContent === 'null' // null
            ) {
              onChange(innerContent)
            }
            // else, keep the template string as is for complex expressions
          }
        }
      }
      setMode('normal')
    }
  }

  const originalChild = React.Children.only(children) as React.ReactElement<any>

  const modeToggleButton = (
    <Button
      size="icon"
      onClick={toggleModeOnClick}
      disabled={disabled}
      title={
        mode === 'normal'
          ? 'Switch to Template Expression Mode'
          : 'Switch to Normal Text Mode'
      }
      className="rounded-md bg-background/70 backdrop-blur-sm hover:bg-muted/80"
    >
      {mode === 'normal' ? (
        <Braces className="h-4 w-4" />
      ) : (
        <KeyRound className="h-4 w-4" />
      )}
    </Button>
  )

  const editorToggleButton =
    advancedEditor && mode === 'template' ? (
      <Button
        variant="ghost"
        onClick={toggleEditorType}
        size="icon"
        disabled={disabled}
        title={
          editorType === 'simple'
            ? 'Switch to Advanced Editor'
            : 'Switch to Simple Editor'
        }
        className="ml-1 rounded-md bg-background/70 backdrop-blur-sm hover:bg-muted/80"
      >
        {editorType === 'simple' ? (
          <Code2 className="h-4 w-4" />
        ) : (
          <Type className="h-4 w-4" />
        )}
      </Button>
    ) : null

  const endContentButtons = useEndContent ? (
    <div className="flex items-center">
      {modeToggleButton}
      {editorToggleButton}
    </div>
  ) : null

  return (
    <div className="relative w-full">
      <div className="w-full">
        {mode === 'template' ? (
          editorType === 'advanced' ? (
            <AdvancedExpressionEditor
              value={typeof value === 'string' ? value : String(value ?? '')}
              onChange={onChange}
              onBlur={onBlur}
              templateEngine={templateEngine}
              disabled={disabled}
              placeholder={
                originalChild.props.placeholder ||
                'Enter template expression...'
              }
              className={cn(originalChild.props.className, 'pr-0', {
                'border-red-300 dark:border-red-700': hasInvalidVariables,
              })}
              endContent={endContentButtons}
            />
          ) : (
            <AutosuggestTemplateInput
              value={typeof value === 'string' ? value : String(value ?? '')}
              onChange={onChange}
              onBlur={onBlur}
              templateEngine={templateEngine}
              disabled={disabled}
              placeholder={
                originalChild.props.placeholder ||
                'Enter template expression...'
              }
              className={cn(originalChild.props.className, 'pr-0', {
                'border-red-300 text-red-500 dark:border-red-700':
                  hasInvalidVariables,
                'focus-visible:ring-red-500': hasInvalidVariables,
              })}
              endContent={endContentButtons}
            />
          )
        ) : (
          React.cloneElement(originalChild, {
            value: value,
            onChange: (e: React.ChangeEvent<HTMLInputElement> | any) => {
              if (e && typeof e.target === 'object' && 'value' in e.target) {
                onChange(e.target.value)
              } else {
                onChange(e)
              }
            },
            onBlur: onBlur,
            disabled: disabled,
            endContent: endContentButtons,
          })
        )}
      </div>

      {/* Floating controls when not using endContent */}
      {!useEndContent && (
        <div className="absolute top-1 right-1 z-10 flex items-center space-x-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleModeOnClick}
            disabled={disabled}
            title={
              mode === 'normal'
                ? 'Switch to Template Expression Mode'
                : 'Switch to Normal Text Mode'
            }
            className="h-7 w-7 rounded-md bg-background/70 p-1 backdrop-blur-sm hover:bg-muted/80"
          >
            {mode === 'normal' ? (
              <Braces className="h-4 w-4" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
          </Button>

          {advancedEditor && mode === 'template' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleEditorType}
              disabled={disabled}
              title={
                editorType === 'simple'
                  ? 'Switch to Advanced Editor'
                  : 'Switch to Simple Editor'
              }
              className="h-7 w-7 rounded-md bg-background/70 p-1 backdrop-blur-sm hover:bg-muted/80"
            >
              {editorType === 'simple' ? (
                <Code2 className="h-4 w-4" />
              ) : (
                <Type className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      )}

      {/* Error indicator */}
      {hasInvalidVariables && (
        <div className="-bottom-5 absolute left-0 text-red-500 text-xs dark:text-red-400">
          Invalid variables or expressions detected
        </div>
      )}
    </div>
  )
}
