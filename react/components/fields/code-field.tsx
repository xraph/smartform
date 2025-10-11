import { CodeEditor } from '@wakflo/code-editor'
import { FormField } from '@wakflo/design-system/components/ui/form.tsx'
import type React from 'react'
import { useFormContext } from 'react-hook-form'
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
  const { control } = useFormContext()
  return (
    <FormField
      control={control}
      name={path}
      render={({ field: formField }) => (
        <CodeEditor
          className="max-h-56 rounded-lg border border-pyro-border-primary"
          minHeight="30px"
          language={field.properties?.language ?? 'json'}
          value={formField?.value}
          onChange={(value: string) => {
            formField.onChange(value)
          }}
        />
      )}
    />
  )
}

export default CodeIDEField
