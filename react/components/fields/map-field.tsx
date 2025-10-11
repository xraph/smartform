import {
  FormControl,
  FormItem,
  FormField as RHFFormField,
} from '@/components/ui/form'
import type React from 'react'
import { useFormContext } from 'react-hook-form'
import type { Field } from '../../core'
import { useSmartForm } from '../context'
import KeyValueEditor from '../extra/key-value-editor'

interface MapFieldProps {
  field: Field // This is the schema field, not RHF field
  path: string
}

const MapField: React.FC<MapFieldProps> = ({ field: schemaField, path }) => {
  const { isFieldEnabled } = useSmartForm()
  const { control } = useFormContext()

  const disabled = !isFieldEnabled(schemaField)
  // const required = isFieldRequired(schemaField)

  return (
    <RHFFormField
      control={control}
      name={path}
      render={({ field: rhfField }) => (
        <FormItem>
          {/*{schemaField.label && (*/}
          {/*  <FormLabel*/}
          {/*    className={*/}
          {/*      required*/}
          {/*        ? 'after:ml-0.5 after:text-red-500 after:content-["*"]'*/}
          {/*        : ''*/}
          {/*    }*/}
          {/*  >*/}
          {/*    {schemaField.label}*/}
          {/*  </FormLabel>*/}
          {/*)}*/}
          <FormControl>
            <KeyValueEditor
              value={rhfField.value || {}}
              onChange={rhfField.onChange}
              onBlur={rhfField.onBlur}
              disabled={disabled}
              smartFormFieldPath={path}
              showTypes={false}
            />
          </FormControl>
          {/*{schemaField.helpText && (*/}
          {/*  <FormDescription>{schemaField.helpText}</FormDescription>*/}
          {/*)}*/}
          {/*<FormMessage />*/}
        </FormItem>
      )}
    />
  )
}

export default MapField
