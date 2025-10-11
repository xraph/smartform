import { Box } from '@/components/ui/box'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import {
  ALargeSmall,
  AlertCircle,
  Binary,
  Braces,
  CalendarDays,
  CheckCircle,
  ChevronDownIcon,
  ChevronUpIcon,
  Code2,
  EyeIcon,
  EyeOffIcon,
  Hash,
  HelpCircle,
  KeyRound,
  List,
  ToggleLeft,
} from 'lucide-react'
import type React from 'react'
import { useMemo } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { HighlighterGeneric, LanguageInput } from 'shiki'
import { createHighlighter } from 'shiki'

import { Textarea } from '@/components/ui/textarea'

import { useTheme } from 'next-themes'
// Import your template engine
import {
  TemplateEngine,
  VariableRegistry,
  type VariableSuggestion,
} from '../../template-engine'
import {
  exprCustomLightTheme,
  exprCustomTheme,
  getExpressionThemeName,
} from './theme'

const DATA_VALUE_POPOVER_ATTR = 'data-value-preview-popover'

// Shiki highlighter instance
let highlighter: HighlighterGeneric<any, any> | null = null
let shikiError = false
let shikiInitPromise: Promise<HighlighterGeneric<any, any> | null> | null = null

// biome-ignore lint/suspicious/useAwait: <explanation>
const initializeShiki = async () => {
  if (highlighter) return highlighter
  if (shikiError) return null
  if (shikiInitPromise) return shikiInitPromise

  shikiInitPromise = (async () => {
    try {
      // Create highlighter with built-in themes first
      const createdHighlighter = await createHighlighter({
        themes: ['github-light', 'github-dark', 'dark-plus'],
        langs: ['javascript', 'typescript', 'json'],
      })

      // Add both custom themes after creation
      await createdHighlighter.loadTheme(exprCustomTheme)
      await createdHighlighter.loadTheme(exprCustomLightTheme)

      // Improved template language definition
      const templateLanguage: LanguageInput = {
        name: 'template',
        scopeName: 'source.template',
        patterns: [
          {
            // Template expressions: ${...}
            name: 'meta.template.expression',
            begin: '\\$\\{',
            end: '\\}',
            beginCaptures: {
              0: { name: 'punctuation.definition.template.begin' },
            },
            endCaptures: {
              0: { name: 'punctuation.definition.template.end' },
            },
            patterns: [
              // Function calls: functionName(
              {
                name: 'meta.function-call',
                match:
                  '\\b(if|eq|ne|gt|lt|gte|lte|add|subtract|multiply|divide|mod|round|concat|length|substring|toLower|toUpper|trim|join|first|last|count|toString|toNumber|toBool|default|coalesce|now|formatDate|addDays|and|or|format)\\s*(?=\\()',
                captures: {
                  1: { name: 'entity.name.function' },
                },
              },
              // Generic function calls
              {
                name: 'meta.function-call.generic',
                match: '\\b([a-zA-Z_][a-zA-Z0-9_]*)\\s*(?=\\()',
                captures: {
                  1: { name: 'entity.name.function' },
                },
              },
              // Variables and property access: user.name, user[0]
              {
                name: 'variable.other',
                match:
                  '\\b[a-zA-Z_][a-zA-Z0-9_]*(?:\\.[a-zA-Z_][a-zA-Z0-9_]*|\\[[0-9]+\\])*(?!\\s*\\()',
              },
              // Numbers
              {
                name: 'constant.numeric',
                match: '\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b',
              },
              // Single quoted strings
              {
                name: 'string.quoted.single',
                begin: "'",
                end: "'",
                patterns: [
                  { match: '\\\\.', name: 'constant.character.escape' },
                ],
              },
              // Double quoted strings
              {
                name: 'string.quoted.double',
                begin: '"',
                end: '"',
                patterns: [
                  { match: '\\\\.', name: 'constant.character.escape' },
                ],
              },
              // Boolean and null
              {
                name: 'constant.language.boolean',
                match: '\\b(?:true|false)\\b',
              },
              {
                name: 'constant.language.null',
                match: '\\b(?:null|undefined)\\b',
              },
              // Operators
              {
                name: 'keyword.operator.comparison',
                match: '(?:==|!=|>=|<=|>|<)',
              },
              {
                name: 'keyword.operator.arithmetic',
                match: '[+\\-*/%]',
              },
              {
                name: 'keyword.operator.logical',
                match: '\\?\\?',
              },
              {
                name: 'keyword.operator.ternary',
                match: '[?:]',
              },
              // Punctuation
              {
                name: 'punctuation.parenthesis',
                match: '[()]',
              },
              {
                name: 'punctuation.separator.comma',
                match: ',',
              },
              {
                name: 'punctuation.bracket.square',
                match: '[\\[\\]]',
              },
              // Whitespace
              {
                name: 'text.whitespace',
                match: '\\s+',
              },
            ],
          },
          // Plain text outside expressions
          {
            name: 'text.plain',
            match: '(?:[^$]+|\\$(?!\\{))+',
          },
        ],
        aliases: ['tmpl', 'expr', 'template-expr'],
        repository: {},
      }

      await createdHighlighter.loadLanguage(templateLanguage)

      highlighter = createdHighlighter

      shikiInitPromise = null
      return highlighter
    } catch (error) {
      console.error('[Shiki Debug] Failed to initialize Shiki:', error)
      shikiError = true
      shikiInitPromise = null
      return null
    }
  })()

  return shikiInitPromise
}

const getIconForSuggestion = (suggestion: VariableSuggestion) => {
  const iconProps = { className: 'mr-2 h-4 w-4 flex-shrink-0' }

  if (suggestion.isFunction) {
    return <Braces {...iconProps} color="rgb(168 85 247)" />
  }
  const type = suggestion.type?.toLowerCase() || ''
  if (type.startsWith('object')) {
    return <Binary {...iconProps} color="rgb(34 197 94)" />
  }
  if (type.startsWith('array')) {
    return <List {...iconProps} color="rgb(20 184 166)" />
  }
  if (type.startsWith('string')) {
    return <ALargeSmall {...iconProps} color="rgb(249 115 22)" />
  }
  if (type.startsWith('number')) {
    return <Hash {...iconProps} color="rgb(59 130 246)" />
  }
  if (type.startsWith('boolean')) {
    return <ToggleLeft {...iconProps} color="rgb(99 102 241)" />
  }
  if (type.startsWith('date')) {
    return <CalendarDays {...iconProps} color="rgb(236 72 153)" />
  }
  if (!suggestion.isFunction && suggestion.expr) {
    return <KeyRound {...iconProps} color="rgb(107 114 128)" />
  }
  return <HelpCircle {...iconProps} color="rgb(156 163 175)" />
}

// Ordered CSS styles for consistent editor appearance
const divEditorSharedStyles: React.CSSProperties = {
  boxSizing: 'border-box',
  fontFamily:
    "var(--font-mono, 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace)",
  fontSize: '14px',
  lineHeight: '1.5',
  margin: 0,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  wordWrap: 'break-word',
  overflowWrap: 'break-word',
}
// Ordered CSS styles for consistent editor appearance
const editorSharedStyles: React.CSSProperties = {
  ...divEditorSharedStyles,
  padding: '12px',
}
// Ordered CSS styles for consistent editor appearance
const inputEditorSharedStyles: React.CSSProperties = {
  ...divEditorSharedStyles,
  paddingInline: '5px !important',
  paddingBlock: '4px',
}

interface AdvancedExpressionEditorProps {
  initialValue?: string
  context?: Record<string, any>
  forceDarkMode?: boolean // Optional prop to force dark mode

  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  templateEngine: TemplateEngine
  className?: string
  placeholder?: string
  disabled?: boolean
  endContent?: any
  size?:
    | 'xs'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | '2xl'
    | '3xl'
    | '4xl'
    | '5xl'
    | '6xl'
}

export function AdvancedExpressionEditor({
  value = '${}',
  onChange,
  templateEngine: propTemplateEngine,
  context = {},
  forceDarkMode,
  endContent,
}: AdvancedExpressionEditorProps) {
  const [mode, setMode] = useState<'template' | 'normal'>('template')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState<VariableSuggestion[]>([])
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1)
  const [cursorPosition, setCursorPosition] = useState(0)
  const [validation, setValidation] = useState<{
    errors: any[]
    warnings: any[]
    isValid: boolean
  }>({ errors: [], warnings: [], isValid: true })
  const [previewResult, setPreviewResult] = useState<string | null>(null)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showExample, setShowExample] = useState(false)
  const [highlightedContent, setHighlightedContent] = useState('')
  const [isHighlighting, setIsHighlighting] = useState(false)
  const [shikiLoadFailed, setShikiLoadFailed] = useState(false)
  const [inlineSuggestion, setInlineSuggestion] = useState<string>('')
  const [showInlineSuggestion, setShowInlineSuggestion] = useState(false)

  // Popover state
  const [hoveredSuggestion, setHoveredSuggestion] =
    useState<VariableSuggestion | null>(null)
  const [isHoverPopoverOpen, setIsHoverPopoverOpen] = useState(false)
  const popoverOpenTimerRef = useRef<number | null>(null)
  const popoverCloseTimerRef = useRef<number | null>(null)

  const { resolvedTheme } = useTheme()
  const isDark = useMemo(() => {
    return forceDarkMode || resolvedTheme === 'dark'
  }, [resolvedTheme])

  const editorRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLDivElement>(null)
  const inlineSuggestionRef = useRef<HTMLDivElement>(null)
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const debouncedValidationRef = useRef<NodeJS.Timeout | null>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // Initialize template engine
  const [templateEngine] = useState(() => {
    if (propTemplateEngine) return propTemplateEngine

    const registry = new VariableRegistry()

    // Add sample variables for demonstration
    registry.registerVariable('user', {
      name: 'John Doe',
      email: 'john@example.com',
      age: 30,
      isActive: true,
    })
    registry.registerVariable('orders', [
      { id: 1, total: 100, date: new Date('2024-01-15') },
      { id: 2, total: 250, date: new Date('2024-01-20') },
    ])

    return new TemplateEngine(registry)
  })

  // Initialize Shiki
  useEffect(() => {
    initializeShiki()
      .then(h => {
        if (h) {
          console.log('[Editor] Shiki initialized successfully')
          setShikiLoadFailed(false)
        } else {
          console.error('[Editor] Shiki failed to initialize')
          setShikiLoadFailed(true)
        }
      })
      .catch(err => {
        console.error('[Editor] Error initializing Shiki:', err)
        setShikiLoadFailed(true)
      })
  }, [])

  // Click outside handler for suggestions and popover
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        editorRef.current &&
        !editorRef.current.contains(target) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(target) &&
        !(target as HTMLElement).closest(`[${DATA_VALUE_POPOVER_ATTR}="true"]`)
      ) {
        setShowSuggestions(false)
        setActiveSuggestionIndex(-1)
        setIsHoverPopoverOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Sync scroll between textarea and highlight overlay
  const syncScroll = useCallback(() => {
    if (editorRef.current) {
      // Sync syntax highlighting overlay
      if (highlightRef.current) {
        const pre = highlightRef.current.querySelector('pre')
        if (pre) {
          pre.scrollTop = editorRef.current.scrollTop
          pre.scrollLeft = editorRef.current.scrollLeft
        }
      }

      // Sync inline suggestion overlay
      if (inlineSuggestionRef.current) {
        inlineSuggestionRef.current.scrollTop = editorRef.current.scrollTop
        inlineSuggestionRef.current.scrollLeft = editorRef.current.scrollLeft
      }
    }
  }, [])

  // Enhanced function to check if there's text on the same line to the right
  const hasTextOnSameLineToRight = (
    text: string,
    cursorPos: number,
  ): boolean => {
    // Find the current line boundaries
    const lines = text.split('\n')
    let currentLineStart = 0
    let currentLineIndex = 0

    // Find which line the cursor is on
    for (const line of lines) {
      const lineEnd = currentLineStart + line.length
      if (cursorPos >= currentLineStart && cursorPos <= lineEnd) {
        break
      }
      currentLineStart = lineEnd + 1 // +1 for the newline character
      currentLineIndex++
    }

    if (currentLineIndex >= lines.length) {
      return false
    }

    const currentLine = lines[currentLineIndex]
    const positionInLine = cursorPos - currentLineStart
    const textToRight = currentLine.substring(positionInLine).trim()

    return textToRight.length > 0
  }

  // Handle syntax highlighting with theme support and improved text wrapping
  useEffect(() => {
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current)
    }

    highlightTimeoutRef.current = setTimeout(() => {
      if (mode === 'template' && value && !shikiLoadFailed && highlighter) {
        setIsHighlighting(true)
        try {
          const themeName = getExpressionThemeName(isDark)
          const html = highlighter.codeToHtml(value, {
            lang: 'template',
            theme: themeName,
          })

          // Parse and modify the HTML to ensure proper styling with text wrapping
          const parser = new DOMParser()
          const doc = parser.parseFromString(html, 'text/html')
          const preElement = doc.querySelector('pre')

          if (preElement) {
            // Apply consistent styling to match textarea exactly with improved wrapping
            const orderedStyles = {
              backgroundColor: 'transparent',
              border: 'none',
              boxSizing: 'border-box',
              fontFamily: editorSharedStyles.fontFamily!,
              fontSize: editorSharedStyles.fontSize!,
              lineHeight: editorSharedStyles.lineHeight!,
              margin: '0',
              overflow: 'auto',
              overflowWrap: 'break-word',
              padding: editorSharedStyles.padding!,
              whiteSpace: editorSharedStyles.whiteSpace!,
              wordBreak: editorSharedStyles.wordBreak!,
              wordWrap: 'break-word',
            }

            // Apply styles in order using for...of
            for (const [property, value] of Object.entries(orderedStyles)) {
              preElement.style.setProperty(property, String(value))
            }

            // Ensure code element doesn't interfere with wrapping
            const codeElement = preElement.querySelector('code')
            if (codeElement) {
              const codeOrderedStyles = {
                background: 'transparent',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                lineHeight: 'inherit',
                padding: '0',
                whiteSpace: 'inherit',
                wordBreak: 'inherit',
                wordWrap: 'inherit',
              }

              for (const [property, value] of Object.entries(
                codeOrderedStyles,
              )) {
                codeElement.style.setProperty(property, value)
              }
            }

            setHighlightedContent(preElement.outerHTML)
          } else {
            setHighlightedContent(html)
          }
        } catch (error) {
          // Fallback to plain text with basic styling and proper wrapping
          const escapedValue = value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
          const textColor = isDark ? '#E8E8E8' : '#2E2E2E'

          const fallbackStyleEntries = [
            ['margin', '0'],
            ['padding', editorSharedStyles.padding!],
            ['font-family', editorSharedStyles.fontFamily!],
            ['font-size', editorSharedStyles.fontSize!],
            ['line-height', editorSharedStyles.lineHeight!],
            ['white-space', 'pre-wrap'],
            ['word-break', 'break-word'],
            ['word-wrap', 'break-word'],
            ['overflow-wrap', 'break-word'],
            ['background', 'transparent'],
            ['border', 'none'],
            ['box-sizing', 'border-box'],
            ['color', textColor],
          ]

          const fallbackStyles = fallbackStyleEntries
            .map(([prop, val]) => `${prop}: ${val}`)
            .join('; ')

          setHighlightedContent(
            `<pre style="${fallbackStyles}"><code style="background: transparent; padding: 0; font-family: inherit; font-size: inherit; color: inherit; white-space: inherit; word-break: inherit;">${escapedValue}</code></pre>`,
          )
        } finally {
          setIsHighlighting(false)
          // Sync scroll after highlighting
          setTimeout(syncScroll, 10)
        }
      } else {
        // Fallback for non-template mode with proper wrapping
        const escapedValue = value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
        const textColor = isDark ? '#E8E8E8' : '#2E2E2E'

        const fallbackStyleEntries = [
          ['margin', '0'],
          ['padding', editorSharedStyles.padding!],
          ['font-family', editorSharedStyles.fontFamily!],
          ['font-size', editorSharedStyles.fontSize!],
          ['line-height', editorSharedStyles.lineHeight!],
          ['white-space', 'pre-wrap'],
          ['word-break', 'break-word'],
          ['word-wrap', 'break-word'],
          ['overflow-wrap', 'break-word'],
          ['background', 'transparent'],
          ['border', 'none'],
          ['box-sizing', 'border-box'],
          ['color', textColor],
        ]

        const fallbackStyles = fallbackStyleEntries
          .map(([prop, val]) => `${prop}: ${val}`)
          .join('; ')

        setHighlightedContent(
          `<pre style="${fallbackStyles}"><code style="background: transparent; padding: 0; font-family: inherit; font-size: inherit; color: inherit; white-space: inherit; word-break: inherit;">${escapedValue}</code></pre>`,
        )
        setIsHighlighting(false)
      }
    }, 150)

    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current)
      }
    }
  }, [value, mode, shikiLoadFailed, syncScroll, isDark])

  // Validation and evaluation
  useEffect(() => {
    if (debouncedValidationRef.current) {
      clearTimeout(debouncedValidationRef.current)
    }

    debouncedValidationRef.current = setTimeout(async () => {
      try {
        // Basic validation
        const errors: any[] = []
        const warnings: any[] = []

        if (value.includes('${') && !value.includes('}')) {
          errors.push({
            message: 'Unclosed template expression',
            position: value.indexOf('${'),
            type: 'syntax',
          })
        }

        const validationResult = {
          errors,
          warnings,
          isValid: errors.length === 0,
        }
        setValidation(validationResult)

        // Evaluate expression if valid
        if (
          validationResult.isValid &&
          mode === 'template' &&
          value.includes('${')
        ) {
          setIsEvaluating(true)
          try {
            const result = await templateEngine.evaluateExpression(value, {
              ...context,
              user: {
                name: 'John Doe',
                email: 'john@example.com',
                age: 30,
                isActive: true,
              },
              orders: [
                { id: 1, total: 100, date: new Date('2024-01-15') },
                { id: 2, total: 250, date: new Date('2024-01-20') },
              ],
            })
            setPreviewResult(String(result))
          } catch (e: any) {
            setPreviewResult(`Error: ${e.message}`)
          } finally {
            setIsEvaluating(false)
          }
        } else {
          setPreviewResult(null)
        }
      } catch (error) {
        setValidation({
          errors: [{ message: 'Validation failed', type: 'internal' }],
          warnings: [],
          isValid: false,
        })
        setPreviewResult(null)
        setIsEvaluating(false)
      }
    }, 300)

    return () => {
      if (debouncedValidationRef.current) {
        clearTimeout(debouncedValidationRef.current)
      }
    }
  }, [value, mode, templateEngine, context])

  // Enhanced inline suggestion calculation with text-to-right check
  const calculateInlineSuggestion = (
    text: string,
    cursorPos: number,
  ): string => {
    if (mode !== 'template') return ''

    // Check if there's text on the same line to the right - if so, disable inline suggestion
    if (hasTextOnSameLineToRight(text, cursorPos)) {
      return ''
    }

    const textForSuggestions = getRelevantTextForSuggestions(text, cursorPos)
    if (!textForSuggestions) return ''

    const suggestions =
      templateEngine.getExpressionSuggestions(textForSuggestions)
    if (suggestions.length === 0) return ''

    // Get the best suggestion (first one)
    const bestSuggestion = suggestions[0]

    // Extract the part after ${
    const expressionStart = textForSuggestions.lastIndexOf('${')
    if (expressionStart === -1) return ''

    const currentExpression = textForSuggestions.substring(expressionStart + 2)
    const suggestionText = bestSuggestion.expr

    // Only show suggestion if it starts with what user has typed
    if (
      suggestionText.toLowerCase().startsWith(currentExpression.toLowerCase())
    ) {
      const completion = suggestionText.substring(currentExpression.length)
      if (bestSuggestion.isFunction && !suggestionText.endsWith('()')) {
        return completion + '()'
      }
      return completion
    }

    return ''
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    const cursorPos = e.target.selectionStart || 0
    // setValue(newValue)
    setCursorPosition(cursorPos)
    onChange?.(newValue)

    if (mode === 'template') {
      const textForSuggestions = getRelevantTextForSuggestions(
        newValue,
        cursorPos,
      )
      if (textForSuggestions !== null) {
        const newSuggestions =
          templateEngine.getExpressionSuggestions(textForSuggestions)
        setSuggestions(newSuggestions)
        setShowSuggestions(newSuggestions.length > 0)
        setActiveSuggestionIndex(newSuggestions.length > 0 ? 0 : -1)

        // Calculate inline suggestion with enhanced logic
        const inlineCompletion = calculateInlineSuggestion(newValue, cursorPos)
        setInlineSuggestion(inlineCompletion)
        setShowInlineSuggestion(inlineCompletion.length > 0)
      } else {
        setShowSuggestions(false)
        setSuggestions([])
        setActiveSuggestionIndex(-1)
        setInlineSuggestion('')
        setShowInlineSuggestion(false)
      }
    } else {
      setInlineSuggestion('')
      setShowInlineSuggestion(false)
    }
  }

  const getRelevantTextForSuggestions = (
    text: string,
    position: number,
  ): string | null => {
    let expressionStart = -1
    for (let i = position - 1; i >= 0; i--) {
      if (text.substring(i, i + 2) === '${') {
        expressionStart = i
        break
      }
      if (text[i] === '}') break
    }
    if (expressionStart === -1 || position < expressionStart + 2) return null
    const expressionEnd = text.indexOf('}', expressionStart)
    if (expressionEnd !== -1 && position > expressionEnd) return null
    return text.substring(expressionStart, position)
  }

  const insertSuggestion = (suggestion: VariableSuggestion) => {
    if (!editorRef.current) return

    const input = editorRef.current
    const currentCursorPos = input.selectionStart || cursorPosition
    const textBeforeCursor = value.substring(0, currentCursorPos)
    const textAfterCursor = value.substring(currentCursorPos)

    let textToInsert = suggestion.expr
    let finalCursorOffset = textToInsert.length

    if (suggestion.isFunction && !textToInsert.endsWith('()')) {
      textToInsert += '()'
      finalCursorOffset = textToInsert.length - 1
    }

    // Simple insertion at cursor
    const newValue = textBeforeCursor + textToInsert + textAfterCursor
    const newCursorPos = currentCursorPos + finalCursorOffset

    // setValue(newValue)
    onChange?.(newValue)
    setShowSuggestions(false)
    setIsHoverPopoverOpen(false)

    setTimeout(() => {
      input.focus()
      input.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveSuggestionIndex(prev => (prev + 1) % suggestions.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveSuggestionIndex(
          prev => (prev - 1 + suggestions.length) % suggestions.length,
        )
      } else if (
        (e.key === 'Enter' || e.key === 'Tab') &&
        activeSuggestionIndex !== -1
      ) {
        e.preventDefault()
        insertSuggestion(suggestions[activeSuggestionIndex])
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setShowSuggestions(false)
        setIsHoverPopoverOpen(false)
      }
    }

    // Accept inline suggestion with Tab
    if (e.key === 'Tab' && showInlineSuggestion && inlineSuggestion) {
      e.preventDefault()
      const currentCursorPos =
        editorRef.current?.selectionStart || cursorPosition
      const newValue =
        value.substring(0, currentCursorPos) +
        inlineSuggestion +
        value.substring(currentCursorPos)
      const newCursorPos = currentCursorPos + inlineSuggestion.length

      // setValue(newValue)
      onChange?.(newValue)
      setShowInlineSuggestion(false)
      setInlineSuggestion('')

      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.focus()
          editorRef.current.setSelectionRange(newCursorPos, newCursorPos)
        }
      }, 0)
    }

    // Trigger suggestions with Ctrl+Space
    if (e.key === ' ' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      const currentCursorPos =
        editorRef.current?.selectionStart || cursorPosition
      const textForSuggestions = getRelevantTextForSuggestions(
        value,
        currentCursorPos,
      )
      const newSuggestions = templateEngine.getExpressionSuggestions(
        textForSuggestions || '',
      )
      setSuggestions(newSuggestions)
      setShowSuggestions(newSuggestions.length > 0)
      setActiveSuggestionIndex(newSuggestions.length > 0 ? 0 : -1)
    }
  }

  const handleCursorPositionChange = (
    e:
      | React.MouseEvent<HTMLTextAreaElement>
      | React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    const target = e.target as HTMLTextAreaElement
    const newCursorPos = target.selectionStart || 0
    setCursorPosition(newCursorPos)

    if (mode === 'template') {
      // Update inline suggestion for new cursor position with enhanced logic
      const inlineCompletion = calculateInlineSuggestion(value, newCursorPos)
      setInlineSuggestion(inlineCompletion)
      setShowInlineSuggestion(inlineCompletion.length > 0)
    }
  }

  // Popover handlers
  const handleSuggestionMouseEnter = (suggestion: VariableSuggestion) => {
    if (popoverOpenTimerRef.current) clearTimeout(popoverOpenTimerRef.current)
    if (popoverCloseTimerRef.current) clearTimeout(popoverCloseTimerRef.current)

    if (
      suggestion.value !== undefined &&
      suggestion.value !== null &&
      !suggestion.isFunction
    ) {
      popoverOpenTimerRef.current = window.setTimeout(() => {
        setHoveredSuggestion(suggestion)
        setIsHoverPopoverOpen(true)
      }, 300)
    }
  }

  const handleSuggestionMouseLeave = () => {
    if (popoverOpenTimerRef.current) clearTimeout(popoverOpenTimerRef.current)
    if (popoverCloseTimerRef.current) clearTimeout(popoverCloseTimerRef.current)

    popoverCloseTimerRef.current = window.setTimeout(() => {
      setIsHoverPopoverOpen(false)
    }, 100)
  }

  const handlePopoverContentMouseEnter = () => {
    if (popoverCloseTimerRef.current) clearTimeout(popoverCloseTimerRef.current)
  }

  const handlePopoverContentMouseLeave = () => {
    popoverCloseTimerRef.current = window.setTimeout(() => {
      setIsHoverPopoverOpen(false)
    }, 100)
  }

  const toggleMode = () => {
    const newMode = mode === 'normal' ? 'template' : 'normal'
    setMode(newMode)

    // Clear suggestions when switching modes
    if (newMode === 'normal') {
      setShowSuggestions(false)
      setSuggestions([])
      setActiveSuggestionIndex(-1)
      setInlineSuggestion('')
      setShowInlineSuggestion(false)
    }
  }

  return (
    <div className="mx-auto w-full space-y-6">
      <div className="relative">
        <div className="overflow-hidden rounded-lg border bg-pyro-bg-primary shadow-none">
          {/* Toolbar */}
          <div className="flex items-center justify-between border-b bg-gray-50 px-3 py-1 dark:bg-gray-800">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMode}
                className="flex items-center space-x-2"
              >
                {mode === 'template' ? (
                  <Code2 className="h-3 w-3" />
                ) : (
                  <KeyRound className="h-3 w-3" />
                )}
                <span>{mode === 'template' ? 'Template' : 'Normal'}</span>
              </Button>

              {validation.isValid ? (
                <div className="flex items-center space-x-1 text-green-600">
                  <CheckCircle className="h-3 w-3" />
                  <span className="text-sm">Valid</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 text-red-600">
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-sm">
                    {validation.errors.length} error(s)
                  </span>
                </div>
              )}

              {isHighlighting && (
                <div className="flex items-center space-x-1 text-blue-600">
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                  <span className="text-sm">Highlighting...</span>
                </div>
              )}

              {shikiLoadFailed && mode === 'template' && (
                <div className="flex items-center space-x-1 text-yellow-600">
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-sm">
                    Syntax highlighting unavailable
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {previewResult && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPreview(!showPreview)}
                  title="Toggle Preview"
                >
                  {showPreview ? (
                    <EyeOffIcon className="h-3 w-3" />
                  ) : (
                    <EyeIcon className="h-3 w-3" />
                  )}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowExample(!showExample)}
                title="Toggle Example"
              >
                {showExample ? (
                  <ChevronUpIcon className="h-3 w-3" />
                ) : (
                  <ChevronDownIcon className="h-3 w-3" />
                )}
              </Button>
              {endContent}
            </div>
          </div>

          {/* Editor Area with Enhanced Text Wrapping */}
          <div className="editor-area-wrapper relative">
            <Textarea
              ref={editorRef}
              value={value}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onKeyUp={handleCursorPositionChange}
              onClick={handleCursorPositionChange}
              onScroll={syncScroll}
              className={cn(
                'advanced-expression-textarea w-full resize-none border-0 bg-transparent outline-none focus:ring-0',
                mode === 'template'
                  ? 'text-transparent caret-blue-500'
                  : 'text-gray-900 dark:text-gray-100',
              )}
              style={{
                ...inputEditorSharedStyles,
                // Enhanced wrapping support
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
              }}
              placeholder={
                mode === 'template'
                  ? '${variable_or_expression}'
                  : 'Enter text...'
              }
              spellCheck={false}
              rows={2}
            />

            {/* Syntax Highlighting Overlay with Enhanced Wrapping */}
            {mode === 'template' && (
              <div
                ref={highlightRef}
                className="syntax-highlight-overlay pointer-events-none absolute inset-0 overflow-auto"
                style={{
                  ...divEditorSharedStyles,
                  paddingInline: '4px',
                  wordWrap: 'break-word',
                  overflowWrap: 'break-word',
                }}
                dangerouslySetInnerHTML={{ __html: highlightedContent }}
              />
            )}

            {/* Enhanced Inline Suggestion Overlay with Text Wrapping */}
            {mode === 'template' &&
              showInlineSuggestion &&
              inlineSuggestion && (
                <div
                  ref={inlineSuggestionRef}
                  className="inline-suggestion-overlay pointer-events-none absolute inset-0 overflow-auto"
                  style={{
                    ...editorSharedStyles,
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                  }}
                >
                  <div style={{ position: 'relative', minHeight: '100%' }}>
                    <span
                      style={{ visibility: 'hidden', color: 'transparent' }}
                    >
                      {value.substring(0, cursorPosition)}
                    </span>
                    <span
                      className="inline-suggestion-text"
                      style={{
                        color: isDark
                          ? 'rgba(156, 163, 175, 0.5)'
                          : 'rgba(107, 114, 128, 0.5)',
                        fontStyle: 'italic',
                        position: 'relative',
                      }}
                    >
                      {inlineSuggestion}
                    </span>
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* Enhanced Suggestions Dropdown with Popover */}
        {showSuggestions && suggestions.length > 0 && (
          <Box
            ref={suggestionsRef}
            className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
          >
            {suggestions.map((suggestion, index) => (
              <Popover
                key={`${suggestion.expr}-${index}-${suggestion.type}`}
                open={
                  isHoverPopoverOpen &&
                  hoveredSuggestion?.expr === suggestion.expr &&
                  hoveredSuggestion?.type === suggestion.type
                }
                onOpenChange={open => {
                  if (!open && hoveredSuggestion?.expr === suggestion.expr) {
                    setIsHoverPopoverOpen(false)
                  }
                }}
              >
                <PopoverTrigger asChild>
                  {/*<Box*/}
                  {/*  className={`flex cursor-pointer items-center justify-between px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 ${*/}
                  {/*    index === activeSuggestionIndex*/}
                  {/*      ? 'bg-gray-100 dark:bg-gray-800'*/}
                  {/*      : ''*/}
                  {/*  }`}*/}
                  {/*  onClick={() => {*/}
                  {/*    insertSuggestionText(suggestion)*/}
                  {/*    setIsHoverPopoverOpen(false) // Close popover on click select*/}
                  {/*  }}*/}
                  {/*  onMouseEnter={() => {*/}
                  {/*    setActiveSuggestionIndex(index)*/}
                  {/*    handleSuggestionMouseEnter(suggestion)*/}
                  {/*  }}*/}
                  {/*  onMouseLeave={handleSuggestionMouseLeave}*/}
                  {/*>*/}
                  {/*  {getIconForSuggestion(suggestion)}*/}
                  {/*  <div className="flex-1">*/}
                  {/*    <div className="font-medium">*/}
                  {/*      {suggestion.expr}*/}
                  {/*      {suggestion.isFunction &&*/}
                  {/*        suggestion.signature &&*/}
                  {/*        suggestion.expr !== suggestion.signature && (*/}
                  {/*          <span className="ml-1 text-gray-400 text-xs dark:text-gray-500">*/}
                  {/*          {suggestion.signature.substring(*/}
                  {/*            suggestion.expr.length,*/}
                  {/*          )}*/}
                  {/*        </span>*/}
                  {/*        )}*/}
                  {/*    </div>*/}
                  {/*    {suggestion.description && (*/}
                  {/*      <div className="text-gray-500 text-xs dark:text-gray-400">*/}
                  {/*        {suggestion.description}*/}
                  {/*      </div>*/}
                  {/*    )}*/}
                  {/*  </div>*/}
                  {/*  <div className="ml-2 rounded bg-gray-200 px-1.5 py-0.5 text-gray-700 text-xs dark:bg-gray-700 dark:text-gray-300">*/}
                  {/*    {suggestion.isFunction ? 'fn' : suggestion.type}*/}
                  {/*  </div>*/}
                  {/*</Box>*/}

                  <Box
                    className={cn(
                      'flex cursor-pointer items-center justify-between px-3 py-2 text-sm transition-colors',
                      index === activeSuggestionIndex
                        ? 'bg-blue-50 dark:bg-blue-900/20'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800',
                    )}
                    onClick={() => {
                      insertSuggestion(suggestion)
                      setIsHoverPopoverOpen(false)
                    }}
                    onMouseEnter={() => {
                      setActiveSuggestionIndex(index)
                      handleSuggestionMouseEnter(suggestion)
                    }}
                    onMouseLeave={handleSuggestionMouseLeave}
                  >
                    {getIconForSuggestion(suggestion)}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-2 leading-none">
                        <span className="font-medium text-gray-900 leading-none dark:text-gray-100">
                          {suggestion.expr}
                        </span>
                        {suggestion.signature && (
                          <span className="font-mono text-gray-500 text-xs dark:text-gray-400">
                            {suggestion.signature}
                          </span>
                        )}
                      </div>
                      {suggestion.description && (
                        <p className="mt-0.5 text-gray-600 text-sm dark:text-gray-400">
                          {suggestion.description}
                        </p>
                      )}
                    </div>
                    <div className="ml-2 rounded bg-gray-100 px-2 py-1 text-gray-700 text-xs dark:bg-gray-800 dark:text-gray-300">
                      {suggestion.isFunction ? 'fn' : suggestion.type}
                    </div>
                  </Box>
                </PopoverTrigger>
                {hoveredSuggestion?.expr === suggestion.expr &&
                  hoveredSuggestion.value !== undefined &&
                  hoveredSuggestion.value !== null &&
                  !hoveredSuggestion.isFunction && (
                    <PopoverContent
                      side="right"
                      align="start"
                      className="z-[60] max-w-xs overflow-auto rounded-md border bg-white p-2 text-xs shadow-md dark:border-gray-700 dark:bg-gray-900"
                      {...{ [DATA_VALUE_POPOVER_ATTR]: 'true' }}
                      onMouseEnter={handlePopoverContentMouseEnter}
                      onMouseLeave={handlePopoverContentMouseLeave}
                    >
                      <h4 className="mb-1 border-gray-200 border-b pb-1 font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-300">
                        Value Preview
                      </h4>
                      <pre className="max-h-40 overflow-auto text-gray-600 dark:text-gray-400">
                        {JSON.stringify(hoveredSuggestion.value, null, 2)}
                      </pre>
                    </PopoverContent>
                  )}
              </Popover>
            ))}
          </Box>
        )}
      </div>

      {/* Preview Result */}
      {mode === 'template' && previewResult && showPreview && (
        <div className="space-y-2">
          <h3 className="flex items-center font-medium text-gray-700 text-sm dark:text-gray-300">
            <CheckCircle className="mr-2 h-3 w-3 text-green-500" />
            Live Preview
            {isEvaluating && (
              <span className="ml-2 text-gray-500 text-xs">Evaluating...</span>
            )}
          </h3>
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
            <pre className="whitespace-pre-wrap text-green-800 text-sm dark:text-green-200">
              {JSON.stringify(previewResult, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Validation Messages */}
      {validation.errors.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center font-medium text-red-700 text-sm dark:text-red-300">
            <AlertCircle className="mr-2 h-3 w-3" />
            Errors
          </h3>
          {validation.errors.map((error, index) => (
            <div
              key={index}
              className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20"
            >
              <p className="text-red-800 text-sm dark:text-red-200">
                {error.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Quick Examples */}
      {showExample && (
        <div className="space-y-4 border-gray-200 border-t pt-6 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-lg dark:text-gray-100">
              Quick Examples
            </h3>
            <div className="text-gray-500 text-sm">
              💡 Press{' '}
              <kbd className="rounded bg-gray-100 px-1.5 py-0.5 text-xs dark:bg-gray-800">
                Tab
              </kbd>{' '}
              to accept inline suggestions
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { label: 'Simple Variable', example: '${user.name}' },
              {
                label: 'Function Call',
                example: '${formatDate(now(), "yyyy-MM-dd")}',
              },
              {
                label: 'Conditional',
                example: '${if(user.isActive, "Active", "Inactive")}',
              },
              {
                label: 'String Operations',
                example:
                  '${concat(user.name, " (", toString(user.age), " years old)")}',
              },
            ].map((item, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto justify-start p-3 text-left"
                onClick={() => {
                  // setValue(item.example)
                  onChange?.(item.example)
                }}
              >
                <div>
                  <div className="font-medium text-sm">{item.label}</div>
                  <div className="mt-1 font-mono text-gray-500 text-xs">
                    {item.example}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
