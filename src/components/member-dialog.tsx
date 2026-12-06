import { useState } from 'react'
import { toast } from 'sonner'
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
import { createMember, updateMember } from '@/lib/db'
import { slugify } from '@/lib/slug'
import type { Member } from '@/lib/types'

const EMOJIS = ['🎁', '🎂', '🎉', '👑', '✨', '🚀', '🎈', '🐻']

type MemberDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  member: Member | null
  existingSlugs: string[]
  onSaved: () => void
}

export function MemberDialog({
  open,
  onOpenChange,
  member,
  existingSlugs,
  onSaved,
}: MemberDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{member ? 'Editar integrante' : 'Nuevo integrante'}</DialogTitle>
          <DialogDescription>
            Cada integrante tiene su propio link publico con su lista de regalos.
          </DialogDescription>
        </DialogHeader>
        {/* El form se monta solo con el dialog abierto: el estado nace limpio cada vez */}
        <MemberForm
          key={member?.id ?? 'nuevo'}
          member={member}
          existingSlugs={existingSlugs}
          onDone={() => onOpenChange(false)}
          onSaved={onSaved}
        />
      </DialogContent>
    </Dialog>
  )
}

function MemberForm({
  member,
  existingSlugs,
  onDone,
  onSaved,
}: {
  member: Member | null
  existingSlugs: string[]
  onDone: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(member?.name ?? '')
  const [slug, setSlug] = useState(member?.slug ?? '')
  const [emoji, setEmoji] = useState(member?.emoji ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(member))
  const [saving, setSaving] = useState(false)

  const handleName = (value: string) => {
    setName(value)
    if (!slugTouched) setSlug(slugify(value))
  }

  const handleSave = async () => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      toast.error('Escribí el nombre del integrante')
      return
    }
    const finalSlug = slugify(slug.trim() || trimmedName)
    if (existingSlugs.includes(finalSlug) && finalSlug !== member?.slug) {
      toast.error('Ese link ya existe. Probá con otro.')
      return
    }

    setSaving(true)
    try {
      if (member) {
        await updateMember(member.id, {
          name: trimmedName,
          slug: finalSlug,
          emoji: emoji.trim() || null,
        })
        toast.success('Integrante actualizado')
      } else {
        await createMember({
          name: trimmedName,
          slug: finalSlug,
          emoji: emoji.trim() || null,
        })
        toast.success('Integrante agregado')
      }
      onDone()
      onSaved()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="member-name">Nombre</Label>
          <Input
            id="member-name"
            value={name}
            onChange={(event) => handleName(event.target.value)}
            placeholder="Josue"
            autoFocus
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="member-slug">Link</Label>
          <div className="flex items-center gap-1 rounded-lg border border-input px-2.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
            <span className="text-muted-foreground text-sm whitespace-nowrap">/lista/</span>
            <input
              id="member-slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true)
                setSlug(event.target.value)
              }}
              placeholder="josue"
              className="h-8 w-full min-w-0 bg-transparent text-sm outline-none"
            />
          </div>
          <p className="text-muted-foreground text-xs">
            Se genera solo a partir del nombre. Puedes cambiarlo.
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="member-emoji">Emoji</Label>
          <div className="flex flex-wrap items-center gap-1.5">
            {EMOJIS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setEmoji(option)}
                className={`size-8 rounded-lg border text-base transition-colors ${
                  emoji === option ? 'border-ring bg-muted' : 'border-input hover:bg-muted/50'
                }`}
              >
                {option}
              </button>
            ))}
            <Input
              id="member-emoji"
              value={emoji}
              onChange={(event) => setEmoji(event.target.value)}
              placeholder="Opcional"
              maxLength={4}
              className="h-8 w-24"
            />
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar'}
        </Button>
      </DialogFooter>
    </>
  )
}
