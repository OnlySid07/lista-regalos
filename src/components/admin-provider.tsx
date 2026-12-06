import * as React from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const STORAGE_KEY = 'lista-regalos:admin'

type AdminContextValue = {
  /** Si el usuario puede ejecutar acciones de escritura sin volver a autenticarse */
  canEdit: boolean
  /** Abre el dialogo de PIN si hace falta. Resuelve true si el usuario tiene permiso. */
  requestAdmin: () => Promise<boolean>
}

const AdminContext = React.createContext<AdminContextValue | null>(null)

export function useAdmin(): AdminContextValue {
  const context = React.useContext(AdminContext)
  if (!context) throw new Error('useAdmin debe usarse dentro de <AdminProvider>')
  return context
}

/**
 * Proteccion opcional de las acciones de escritura.
 * Define VITE_ADMIN_PIN en tu .env.local para pedir un PIN.
 * OJO: es una proteccion de interfaz, no de seguridad real (ver README).
 */
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const pin = (import.meta.env.VITE_ADMIN_PIN ?? '').trim()
  const required = pin.length > 0

  const [unlocked, setUnlocked] = React.useState(() => {
    if (!required) return true
    if (typeof sessionStorage === 'undefined') return false
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  })
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState('')
  const [error, setError] = React.useState('')
  const resolver = React.useRef<((granted: boolean) => void) | null>(null)

  const requestAdmin = React.useCallback(() => {
    if (!required || unlocked) return Promise.resolve(true)
    setValue('')
    setError('')
    setOpen(true)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [required, unlocked])

  const close = React.useCallback((granted: boolean) => {
    setOpen(false)
    resolver.current?.(granted)
    resolver.current = null
  }, [])

  const submit = () => {
    if (value === pin) {
      sessionStorage.setItem(STORAGE_KEY, '1')
      setUnlocked(true)
      close(true)
      return
    }
    setError('Ese PIN no es correcto')
  }

  const contextValue = React.useMemo<AdminContextValue>(
    () => ({ canEdit: !required || unlocked, requestAdmin }),
    [required, unlocked, requestAdmin],
  )

  return (
    <AdminContext.Provider value={contextValue}>
      {children}
      <Dialog open={open} onOpenChange={(next) => !next && close(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modo edición</DialogTitle>
            <DialogDescription>
              Ingresá el PIN para poder agregar o modificar regalos.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="admin-pin">PIN</Label>
            <Input
              id="admin-pin"
              type="password"
              autoFocus
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                setError('')
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') submit()
              }}
              placeholder="••••"
            />
            {error ? <p className="text-destructive text-sm">{error}</p> : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => close(false)}>
              Cancelar
            </Button>
            <Button onClick={submit}>Desbloquear</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminContext.Provider>
  )
}
