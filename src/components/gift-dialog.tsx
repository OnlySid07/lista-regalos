import { useCallback, useEffect, useRef, useState } from 'react'
import { ImageOffIcon, Loader2Icon, SparklesIcon } from 'lucide-react'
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
import { Textarea } from '@/components/ui/textarea'
import { createGift, updateGift } from '@/lib/db'
import { fetchOgInfo } from '@/lib/og'
import { looksLikeUrl, normalizeUrl } from '@/lib/slug'
import type { Gift } from '@/lib/types'

type GiftDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  memberId: string
  gift: Gift | null
  onSaved: () => void
}

export function GiftDialog({ open, onOpenChange, memberId, gift, onSaved }: GiftDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{gift ? 'Editar regalo' : 'Nuevo regalo'}</DialogTitle>
          <DialogDescription>
            Pega el link del producto y la imagen de referencia se carga sola.
          </DialogDescription>
        </DialogHeader>
        {/* El form se monta solo con el dialog abierto: el estado nace limpio cada vez */}
        <GiftForm
          key={gift?.id ?? 'nuevo'}
          memberId={memberId}
          gift={gift}
          onDone={() => onOpenChange(false)}
          onSaved={onSaved}
        />
      </DialogContent>
    </Dialog>
  )
}

function GiftForm({
  memberId,
  gift,
  onDone,
  onSaved,
}: {
  memberId: string
  gift: Gift | null
  onDone: () => void
  onSaved: () => void
}) {
  const [title, setTitle] = useState(gift?.title ?? '')
  const [url, setUrl] = useState(gift?.url ?? '')
  const [price, setPrice] = useState(gift?.price !== null && gift?.price !== undefined ? String(gift.price) : '')
  const [note, setNote] = useState(gift?.note ?? '')
  const [imageUrl, setImageUrl] = useState(gift?.imageUrl ?? '')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [imageBroken, setImageBroken] = useState(false)
  const timer = useRef<number | null>(null)

  const extract = useCallback(async (target: string) => {
    if (!looksLikeUrl(target)) return
    setLoading(true)
    try {
      const info = await fetchOgInfo(target)
      if (info.image) {
        setImageUrl(info.image)
        setImageBroken(false)
      }
      setTitle((current) => (current.trim() ? current : (info.title ?? '')))
      setPrice((current) =>
        current.trim() ? current : info.price !== null ? String(info.price) : '',
      )
      if (info.image) toast.success('Imagen y datos extraidos del link')
    } catch {
      toast.error('No se pudo leer el link')
    } finally {
      setLoading(false)
    }
  }, [])

  // Extraccion automatica 1 segundo despues de escribir/peegar el link
  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current)
    if (!looksLikeUrl(url)) return
    timer.current = window.setTimeout(() => {
      void extract(url)
    }, 1000)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [url, extract])

  const handleSave = async () => {
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      toast.error('Poné un nombre al regalo')
      return
    }
    const numericPrice = price.trim() ? Number(price.replace(/[^\d.]/g, '')) : null

    setSaving(true)
    try {
      const payload = {
        title: trimmedTitle,
        url: url.trim() ? normalizeUrl(url) : null,
        price: numericPrice !== null && Number.isFinite(numericPrice) ? numericPrice : null,
        note: note.trim() || null,
        imageUrl: imageUrl.trim() || null,
      }
      if (gift) {
        await updateGift(gift.id, payload)
        toast.success('Regalo actualizado')
      } else {
        await createGift(memberId, payload)
        toast.success('Regalo agregado')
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
          <Label htmlFor="gift-title">Que es</Label>
          <Input
            id="gift-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Auriculares inalambricos"
            autoFocus
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="gift-url">Link del producto</Label>
          <div className="flex gap-2">
            <Input
              id="gift-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://tienda.com/producto"
              inputMode="url"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Extraer imagen del link"
              disabled={loading || !looksLikeUrl(url)}
              onClick={() => void extract(url)}
            >
              {loading ? <Loader2Icon className="animate-spin" /> : <SparklesIcon />}
            </Button>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="gift-price">Precio</Label>
          <Input
            id="gift-price"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="120000"
            inputMode="numeric"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="gift-note">Nota</Label>
          <Textarea
            id="gift-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Marca, talla, color... lo que ayuda a elegir"
            rows={2}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="gift-image">Imagen de referencia</Label>
          {imageUrl && !imageBroken ? (
            <div className="flex items-start gap-3">
              <img
                src={imageUrl}
                alt="Referencia del regalo"
                onError={() => setImageBroken(true)}
                className="size-20 rounded-lg border object-cover"
              />
              <div className="grid flex-1 gap-2">
                <Input
                  id="gift-image"
                  value={imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value)
                    setImageBroken(false)
                  }}
                  placeholder="https://..."
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setImageUrl('')
                    setImageBroken(false)
                  }}
                >
                  <ImageOffIcon />
                  Quitar imagen
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Input
                id="gift-image"
                value={imageBroken ? '' : imageUrl}
                onChange={(event) => {
                  setImageUrl(event.target.value)
                  setImageBroken(false)
                }}
                placeholder="Se completa sola con el link (o pegala aqui)"
              />
              {imageBroken ? (
                <p className="text-muted-foreground text-xs">
                  La imagen no se pudo cargar, revisa el link.
                </p>
              ) : null}
            </div>
          )}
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
