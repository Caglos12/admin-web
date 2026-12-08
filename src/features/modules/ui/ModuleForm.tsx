import { Controller } from 'react-hook-form'
import { FormActions } from '@/shared/components/FormActions'
import { FormAlert } from '@/shared/components/FormAlert'
import { FormInput } from '@/shared/components/FormInput'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useModuleForm } from '../application/use-module-form'
import { MODULE_FORM_FIELDS, NO_PARENT, modulePaths, type Module } from '../domain/module.types'

export function ModuleForm({ module }: { module?: Module }) {
  const { form, mode, serverError, parentOptions, onSubmit, isPending } = useModuleForm(module)

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Datos del módulo</CardTitle>
        <CardDescription>
          {mode === 'create'
            ? 'Al crearlo se generan sus 7 permisos: listar, ver, crear, editar, eliminar, desactivar y exportar.'
            : 'La clave no se puede cambiar porque define los nombres de los permisos.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="module-form" onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <FormAlert error={serverError} fields={MODULE_FORM_FIELDS} />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput control={form.control} name="name" label="Nombre" autoComplete="off" required />
              <FormInput
                control={form.control}
                name="key"
                label="Clave"
                autoComplete="off"
                required={mode === 'create'}
                disabled={mode === 'edit'}
                description={mode === 'create' ? 'Ej. inventario → permisos inventario.list, inventario.view…' : undefined}
              />
            </div>
            <Controller
              control={form.control}
              name="parent_id"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="parent_id">Módulo padre</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="parent_id" aria-invalid={fieldState.invalid} onBlur={field.onBlur}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_PARENT}>— Ninguno (raíz del menú) —</SelectItem>
                      {parentOptions.map((option) => (
                        <SelectItem key={option.id} value={String(option.id)}>
                          <span style={{ paddingLeft: option.depth * 12 }}>{option.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Déjalo vacío para que aparezca en el primer nivel del menú.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput control={form.control} name="route" label="Ruta" placeholder="/inventario" autoComplete="off" />
              <FormInput control={form.control} name="icon" label="Icono" placeholder="box" autoComplete="off" description="Nombre de un icono de lucide." />
            </div>
            <div className="grid gap-6 sm:grid-cols-[140px_1fr]">
              <FormInput control={form.control} name="order" label="Orden" type="number" min={0} required />
              <FormInput control={form.control} name="description" label="Descripción" autoComplete="off" />
            </div>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="border-t">
        <div className="w-full">
          <FormActions
            form="module-form"
            cancelTo={module ? modulePaths.detail(module.id) : modulePaths.list}
            submitLabel={mode === 'create' ? 'Crear módulo' : 'Guardar cambios'}
            isPending={isPending}
          />
        </div>
      </CardFooter>
    </Card>
  )
}
