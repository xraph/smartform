import { CodeFrameworkEditor } from '@wakflo/code-editor'
import { CodeFramework, type CodeFrameworkProps } from '@wakflo/wakflo-types'
import type React from 'react'
import { useMemo } from 'react'
import type { Field } from '../../core'

interface CodeIDEFieldProps {
  field: Field
  formField: any
  path: string
}

const CodeIDEField: React.FC<CodeIDEFieldProps> = ({
  field,
  path,
  formField,
}) => {
  const framework = useMemo(() => {
    switch (field.properties?.language) {
      case 'nodejs':
        return CodeFramework.Nodejs
      case 'golang':
        return CodeFramework.Nodejs
      default:
        return CodeFramework.Nodejs
    }
  }, [field.properties?.language])
  const initialValues = useMemo<CodeFrameworkProps>(() => {
    return {
      framework: field.properties?.framework || framework,
      entryPath: field.properties?.entryPath || 'index.ts',
      sourcePath: field.properties?.sourcePath || 'src',
      files: formField.value || field.defaultValue,
    }
  }, [framework])

  return (
    <div className="w-full">
      <CodeFrameworkEditor
        onChange={value => {
          console.log('onChange gggggg === >', value, initialValues)
          formField.onChange(value.files)
        }}
        framework={framework}
        value={initialValues}
      />
    </div>
  )
}

export default CodeIDEField
