import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { Input } from '@/shared/ui/input'

interface SearchInputProps {
  value: string | undefined
  onChange: (value: string | undefined) => void
  placeholder?: string
}

/** Input de búsqueda con debounce: solo dispara onChange cuando el usuario deja de escribir. */
export function SearchInput({ value, onChange, placeholder = 'Buscar…' }: SearchInputProps) {
  const [text, setText] = useState(value ?? '')
  const debounced = useDebouncedValue(text)

  useEffect(() => {
    const next = debounced.trim() || undefined
    if (next !== (value || undefined)) onChange(next)
  }, [debounced])

  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} className="pl-8" aria-label={placeholder} />
      {text && (
        <button
          type="button"
          onClick={() => setText('')}
          className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label="Limpiar búsqueda"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
