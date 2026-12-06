import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon, Loader2Icon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { useAdmin } from '@/components/admin-provider'
import { ConfirmDelete } from '@/components/confirm-delete'
import { CopyButton } from '@/components/copy-button'
import { GiftCard } from '@/components/gift-card'
import { GiftDialog } from '@/components/gift-dialog'
import { MemberDialog } from '@/components/member-dialog'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { deleteGift, getMemberBySlug, listGifts, moveGift } from '@/lib/db'
import { initials } from '@/lib/format'
import type { Gift, Member } from '@/lib/types'

export default function MemberList() {
  const { slug = '' } = useParams()
  const [member, setMember] = useState<Member | null>(null)
  const [gifts, setGifts] = useState<Gift[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingGift, setEditingGift] = useState<Gift | null>(null)
  const [deletingGift, setDeletingGift] = useState<Gift | null>(null)
  const [memberDialogOpen, setMemberDialogOpen] = useState(false)
  const { requestAdmin } = useAdmin()

  const load = useCallback(async () => {
    try {
      const found = await getMemberBySlug(slug)
      if (!found) {
        setNotFound(true)
        return
      }
      setMember(found)
      setGifts(await listGifts(found.id))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo cargar la lista')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    void load()
  }, [load])

  const shareUrl = member ? `${window.location.origin}/lista/${member.slug}` : ''

  const openCreate = async () => {
    if (!(await requestAdmin())) return
    setEditingGift(null)
    setDialogOpen(true)
  }

  const openEdit = async (gift: Gift) => {
    if (!(await requestAdmin())) return
    setEditingGift(gift)
    setDialogOpen(true)
  }

  const handleDeleteGift = async () => {
    if (!deletingGift) return
    try {
      await deleteGift(deletingGift.id)
      toast.success('Regalo eliminado')
      setDeletingGift(null)
      void load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar')
    }
  }

  const handleMove = async (gift: Gift, direction: -1 | 1) => {
    if (!member) return
    try {
      await moveGift(member.id, gift.id, direction)
      void load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo reordenar')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2Icon className="text-muted-foreground size-6 animate-spin" />
      </div>
    )
  }

  if (notFound || !member) {
    return (
      <div className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-lg font-medium">Esta lista no existe</p>
        <p className="text-muted-foreground text-sm">
          Revisa el link o{' '}
          <Link to="/" className="underline underline-offset-4">
            vuelve al inicio
          </Link>
          .
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link to="/">
            <ArrowLeftIcon />
            Todas las listas
          </Link>
        </Button>
        <ThemeToggle />
      </div>

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-muted flex size-14 shrink-0 items-center justify-center rounded-full text-2xl">
            {member.emoji ?? initials(member.name)}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Regalos de {member.name}
            </h1>
            <p className="text-muted-foreground text-sm">
              {gifts.length} {gifts.length === 1 ? 'regalo' : 'regalos'} en la lista
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CopyButton value={shareUrl} label="Copiar link" />
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Editar integrante"
            onClick={() => void requestAdmin().then((ok) => ok && setMemberDialogOpen(true))}
          >
            <PencilIcon />
          </Button>
          <Button onClick={openCreate}>
            <PlusIcon />
            Regalo
          </Button>
        </div>
      </header>

      {gifts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <p className="font-medium">Esta lista todavia esta vacia</p>
          <p className="text-muted-foreground text-sm">
            Agrega el primer regalo que le gustaria recibir.
          </p>
          <Button onClick={openCreate}>
            <PlusIcon />
            Agregar regalo
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gifts.map((gift, index) => (
            <div key={gift.id} className="relative">
              <GiftCard
                gift={gift}
                onEdit={() => void openEdit(gift)}
                onDelete={() => setDeletingGift(gift)}
              />
              {gifts.length > 1 ? (
                <div className="absolute top-2 left-2 flex gap-1">
                  <Button
                    variant="secondary"
                    size="icon-xs"
                    aria-label="Subir en la lista"
                    disabled={index === 0}
                    onClick={() => void handleMove(gift, -1)}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon-xs"
                    aria-label="Bajar en la lista"
                    disabled={index === gifts.length - 1}
                    onClick={() => void handleMove(gift, 1)}
                  >
                    ↓
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <GiftDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        memberId={member.id}
        gift={editingGift}
        onSaved={() => void load()}
      />

      <MemberDialog
        open={memberDialogOpen}
        onOpenChange={setMemberDialogOpen}
        member={member}
        existingSlugs={[member.slug]}
        onSaved={() => void load()}
      />

      <ConfirmDelete
        open={Boolean(deletingGift)}
        onOpenChange={(open) => !open && setDeletingGift(null)}
        title="Eliminar este regalo?"
        description={`"${deletingGift?.title ?? ''}" se quita de la lista.`}
        onConfirm={() => void handleDeleteGift()}
      />

      <footer className="text-muted-foreground mt-10 flex items-center justify-center gap-1 text-xs">
        <Trash2Icon className="size-3" />
        <span>Los cambios se guardan al instante.</span>
      </footer>
    </div>
  )
}
