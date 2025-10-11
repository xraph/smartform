import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import type React from 'react'
import { useEffect, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import type { Field } from '../../core'
import { evaluateCondition } from '../../core'
import { useSmartForm } from '../context'

interface BranchFieldProps {
  field: Field
  path: string
}

const BranchField: React.FC<BranchFieldProps> = ({ field, path }) => {
  const { isFieldEnabled, formState } = useSmartForm()
  const { control } = useFormContext()

  const [branchResult, setBranchResult] = useState<boolean | null>(null)

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const disabled = !isFieldEnabled(field)
  const condition = field.properties?.condition

  // Evaluate the branch condition whenever form state changes
  useEffect(() => {
    if (!condition) {
      setBranchResult(null)
      return
    }

    const result = evaluateCondition(condition, formState)
    setBranchResult(result)
  }, [condition, formState])

  // Get the branch forms
  const trueBranch = field.properties?.trueBranch as string | undefined
  const falseBranch = field.properties?.falseBranch as string | undefined

  // Determine which branch to show
  const branchToShow =
    branchResult === true
      ? trueBranch
      : branchResult === false
        ? falseBranch
        : null

  return (
    <FormField
      control={control}
      name={path}
      render={() => (
        <FormItem>
          <FormLabel>{field.label}</FormLabel>

          <FormControl>
            <Card>
              <CardHeader>
                <CardTitle>{field.label}</CardTitle>
              </CardHeader>

              <CardContent>
                {branchToShow ? (
                  <div className="text-sm">
                    <p>
                      {branchResult === true
                        ? `Condition met: showing ${trueBranch}`
                        : `Condition not met: showing ${falseBranch}`}
                    </p>

                    {/* In a real implementation, you would render the selected form here */}
                    <div className="mt-4 rounded-md border p-4">
                      {/* Placeholder for branch form content */}
                      <p>
                        Branch content for {branchToShow} would appear here.
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">
                    {condition
                      ? 'Evaluating condition...'
                      : 'No condition specified for this branch.'}
                  </p>
                )}
              </CardContent>
            </Card>
          </FormControl>

          {field.helpText && (
            <FormDescription>{field.helpText}</FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default BranchField
