import type { ThemeInput } from 'shiki'

export const exprCustomThemeName = 'expr-custom-theme'
export const exprCustomLightThemeName = 'expr-custom-light-theme'

// Dark theme with improved contrast
export const exprCustomTheme: ThemeInput = {
  name: exprCustomThemeName,
  type: 'dark',
  displayName: 'Expression Custom Dark Theme',
  fg: '#E8E8E8', // Brighter foreground for better contrast
  bg: 'transparent',

  settings: [
    // Template expression delimiters: ${ and }
    {
      scope: [
        'punctuation.definition.template.begin',
        'punctuation.definition.template.end',
      ],
      settings: {
        foreground: '#4FC3F7', // Brighter blue for better visibility
        fontStyle: 'bold',
      },
    },

    // Function names
    {
      scope: ['entity.name.function'],
      settings: {
        foreground: '#FFD54F', // More vibrant yellow
        fontStyle: 'italic',
      },
    },

    // Variables and property access
    {
      scope: ['variable.other'],
      settings: {
        foreground: '#81D4FA', // Lighter blue for better contrast
      },
    },

    // Numbers
    {
      scope: ['constant.numeric'],
      settings: {
        foreground: '#A5D6A7', // Brighter green
      },
    },

    // Strings (both single and double quoted)
    {
      scope: ['string.quoted.single', 'string.quoted.double'],
      settings: {
        foreground: '#FFAB91', // Brighter orange
      },
    },

    // String escape sequences
    {
      scope: ['constant.character.escape'],
      settings: {
        foreground: '#FFCC80', // Lighter orange for escapes
      },
    },

    // Boolean values and null
    {
      scope: ['constant.language.boolean', 'constant.language.null'],
      settings: {
        foreground: '#64B5F6', // Brighter blue
        fontStyle: 'bold',
      },
    },

    // Comparison operators: ==, !=, >, <, etc.
    {
      scope: ['keyword.operator.comparison'],
      settings: {
        foreground: '#E1BEE7', // Lighter purple
      },
    },

    // Arithmetic operators: +, -, *, /, %
    {
      scope: ['keyword.operator.arithmetic'],
      settings: {
        foreground: '#EF9A9A', // Lighter red
      },
    },

    // Logical operators: ??
    {
      scope: ['keyword.operator.logical'],
      settings: {
        foreground: '#80CBC4', // Brighter teal
      },
    },

    // Ternary operators: ? :
    {
      scope: ['keyword.operator.ternary'],
      settings: {
        foreground: '#E1BEE7', // Matching comparison operators
      },
    },

    // Parentheses
    {
      scope: ['punctuation.parenthesis'],
      settings: {
        foreground: '#E8E8E8', // Match main foreground
      },
    },

    // Commas
    {
      scope: ['punctuation.separator.comma'],
      settings: {
        foreground: '#E8E8E8',
      },
    },

    // Square brackets for array access
    {
      scope: ['punctuation.bracket.square'],
      settings: {
        foreground: '#E8E8E8',
      },
    },

    // Plain text outside template expressions
    {
      scope: ['text.plain'],
      settings: {
        foreground: '#BDBDBD', // Slightly dimmed but still readable
      },
    },

    // Template expression container
    {
      scope: ['meta.template.expression'],
      settings: {
        // No specific styling - inherits from inner tokens
      },
    },

    // Function call container
    {
      scope: ['meta.function-call'],
      settings: {
        // No specific styling - inherits from inner tokens
      },
    },
  ],

  colors: {
    'editor.foreground': '#E8E8E8',
    'editor.background': 'transparent',
    'editorCursor.foreground': '#FFFFFF',
    'editor.selectionBackground': '#404040',
    'editor.lineHighlightBackground': '#2A2A2A30',
  },
}

// Light theme with high contrast
export const exprCustomLightTheme: ThemeInput = {
  name: exprCustomLightThemeName,
  type: 'light',
  displayName: 'Expression Custom Light Theme',
  fg: '#2E2E2E', // Dark foreground for light background
  bg: 'transparent',

  settings: [
    // Template expression delimiters: ${ and }
    {
      scope: [
        'punctuation.definition.template.begin',
        'punctuation.definition.template.end',
      ],
      settings: {
        foreground: '#0277BD', // Dark blue for visibility on light background
        fontStyle: 'bold',
      },
    },

    // Function names
    {
      scope: ['entity.name.function'],
      settings: {
        foreground: '#F57F17', // Dark yellow/orange
        fontStyle: 'italic',
      },
    },

    // Variables and property access
    {
      scope: ['variable.other'],
      settings: {
        foreground: '#0288D1', // Dark blue
      },
    },

    // Numbers
    {
      scope: ['constant.numeric'],
      settings: {
        foreground: '#2E7D32', // Dark green
      },
    },

    // Strings (both single and double quoted)
    {
      scope: ['string.quoted.single', 'string.quoted.double'],
      settings: {
        foreground: '#D84315', // Dark orange/red
      },
    },

    // String escape sequences
    {
      scope: ['constant.character.escape'],
      settings: {
        foreground: '#FF6F00', // Darker orange
      },
    },

    // Boolean values and null
    {
      scope: ['constant.language.boolean', 'constant.language.null'],
      settings: {
        foreground: '#1565C0', // Dark blue
        fontStyle: 'bold',
      },
    },

    // Comparison operators: ==, !=, >, <, etc.
    {
      scope: ['keyword.operator.comparison'],
      settings: {
        foreground: '#7B1FA2', // Dark purple
      },
    },

    // Arithmetic operators: +, -, *, /, %
    {
      scope: ['keyword.operator.arithmetic'],
      settings: {
        foreground: '#C62828', // Dark red
      },
    },

    // Logical operators: ??
    {
      scope: ['keyword.operator.logical'],
      settings: {
        foreground: '#00695C', // Dark teal
      },
    },

    // Ternary operators: ? :
    {
      scope: ['keyword.operator.ternary'],
      settings: {
        foreground: '#7B1FA2', // Matching comparison operators
      },
    },

    // Parentheses
    {
      scope: ['punctuation.parenthesis'],
      settings: {
        foreground: '#2E2E2E', // Match main foreground
      },
    },

    // Commas
    {
      scope: ['punctuation.separator.comma'],
      settings: {
        foreground: '#2E2E2E',
      },
    },

    // Square brackets for array access
    {
      scope: ['punctuation.bracket.square'],
      settings: {
        foreground: '#2E2E2E',
      },
    },

    // Plain text outside template expressions
    {
      scope: ['text.plain'],
      settings: {
        foreground: '#616161', // Dimmed but readable on light background
      },
    },

    // Template expression container
    {
      scope: ['meta.template.expression'],
      settings: {
        // No specific styling - inherits from inner tokens
      },
    },

    // Function call container
    {
      scope: ['meta.function-call'],
      settings: {
        // No specific styling - inherits from inner tokens
      },
    },
  ],

  colors: {
    'editor.foreground': '#2E2E2E',
    'editor.background': 'transparent',
    'editorCursor.foreground': '#000000',
    'editor.selectionBackground': '#E3F2FD',
    'editor.lineHighlightBackground': '#F5F5F530',
  },
}

// Utility function to get the appropriate theme based on dark mode
export const getExpressionTheme = (isDark: boolean): ThemeInput => {
  return isDark ? exprCustomTheme : exprCustomLightTheme
}

// Utility function to get theme name based on dark mode
export const getExpressionThemeName = (isDark: boolean): string => {
  return isDark ? exprCustomThemeName : exprCustomLightThemeName
}
