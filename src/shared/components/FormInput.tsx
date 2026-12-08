import type { ComponentProps } from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { REQUIRED_MARK } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { PasswordInput } from './PasswordInput'

interface FormInputProps<T extends FieldValues> extends Omit<ComponentProps<typeof Input>, 'name' | 'defaultValue'> {
  control: Control<T>
  name: Path<T>
  label: string
  description?: string
}

/**
 * Input de shadcn conectado a react-hook-form: label, descripción, error y
 * marca de obligatorio. Con type="password" agrega el botón mostrar/ocultar.
 */
export function FormInput<T extends FieldValues>({ control, name, label, description, onChange, required, type, ...inputProps }: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const props = {
          ...inputProps,
          ...field,
          value: field.value ?? '',
          id: name,
          'aria-invalid': fieldState.invalid,
          'aria-required': required,
          onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
            field.onChange(event)
            onChange?.(event)
          },
        }

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name} className={cn(required && REQUIRED_MARK)}>
              {label}
            </FieldLabel>
            {type === 'password' ? <PasswordInput {...props} /> : <Input {...props} type={type} />}
            {description && <FieldDescription>{description}</FieldDescription>}
            <FieldError errors={[fieldState.error]} />
          </Field>
        )
      }}
    />
  )
}
