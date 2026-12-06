import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  GiftIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  SnowflakeIcon,
  Trash2Icon,
  TreePineIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAdmin } from '@/components/admin-provider'
import { ConfirmDelete } from '@/components/confirm-delete'
import { CopyButton } from '@/components/copy-button'
import { GiftCard } from '@/components/gift-card'
import { GiftDialog } from '@/components/gift-dialog'
import { MemberDialog } from '@/components/member-dialog'
import { Button } from '@/components/ui/button'
import { XmasFrame } from '@/components/xmas-frame'
import { deleteGift, deleteMember, getMemberBySlug, listGifts, moveGift } from '@/lib/db'
import type { Gift, Member } from '@/lib/types'

const GIFT_SPANS = [
  'sm:col-span-2 sm:row-span-2',
  '',
  '',
  'sm:row-span-2',
  '',
  '',
  'sm:col-span-2',
  '',
  '',
  'sm:row-span-2',
  '',
  'sm:col-span-2',
] as const

export default function MemberList() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const [member, setMember] = useState<Member | null>(null)
  const [gifts, setGifts] = useState<Gift[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingGift, setEditingGift] = useState<Gift | null>(null)
  const [deletingGift, setDeletingGift] = useState<Gift | null>(null)
  const [memberDialogOpen, setMemberDialogOpen] = useState(false)
  const [deletingMember, setDeletingMember] = useState(false)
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

  const handleDeleteMember = async () => {
    if (!member) return
    try {
      await deleteMember(member.id)
      toast.success(`${member.name} eliminado`)
      setDeletingMember(false)
      navigate('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar')
    }
  }

  if (loading) {
    return (
      <div className="xmas-shell flex min-h-svh flex-col items-center justify-center gap-4">
        <XmasFrame />
        <Loader2Icon className="size-8 animate-spin text-xmas-cream/80" />
        <p className="font-script text-3xl text-xmas-cream/90">Preparando los regalos...</p>
      </div>
    )
  }

  if (notFound || !member) {
    return (
      <div className="xmas-shell flex min-h-svh flex-col items-center justify-center px-6 text-center">
        <XmasFrame />
        <div className="relative z-10 flex max-w-md flex-col items-center gap-4">
          <TreePineIcon className="size-12 text-xmas-cream/75" strokeWidth={1.2} />
          <h1 className="font-script text-[clamp(2.8rem,8vw,4.5rem)] leading-[0.9] text-xmas-cream">
            Esta ventanita no existe
          </h1>
          <p className="text-sm text-xmas-cream/75">
            Revisá el link o volvé al inicio para elegir otra lista.
          </p>
          <Button asChild className="mt-1">
            <Link to="/">
              <ArrowLeftIcon />
              Volver al inicio
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="xmas-shell">
      <XmasFrame />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-10 pb-16 sm:px-10 sm:pt-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
          <Button asChild variant="ghost" size="sm" className="rounded-full">
            <Link to="/">
              <ArrowLeftIcon />
              Todas las listas
            </Link>
          </Button>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <CopyButton value={shareUrl} label="Copiar link" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => void requestAdmin().then((ok) => ok && setMemberDialogOpen(true))}
            >
              <PencilIcon />
              Editar nombre
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={`Eliminar a ${member.name}`}
              className="text-destructive hover:text-destructive"
              onClick={() => void requestAdmin().then((ok) => ok && setDeletingMember(true))}
            >
              <Trash2Icon />
            </Button>
            <Button onClick={() => void openCreate()} className="rounded-full px-4">
              <PlusIcon />
              Regalo
            </Button>
          </div>
        </div>

        <header className="mx-auto mb-10 flex max-w-3xl flex-col items-center text-center">
          <div className="xmas-medallion">
            <GiftIcon className="size-7 text-xmas-ink" strokeWidth={1.5} />
          </div>
          <p className="xmas-eyebrow mt-4">Lista de regalos</p>
          <h1 className="font-script mt-4 max-w-full text-[clamp(2.6rem,6.8vw,5rem)] leading-[0.9] text-balance break-words text-xmas-cream drop-shadow-[0_3px_0_rgba(80,5,16,0.3)]">
            Los regalos de {member.name}
          </h1>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-xmas-cream/80">
            <SnowflakeIcon className="size-3.5" />
            {gifts.length} {gifts.length === 1 ? 'regalo' : 'regalos'} para esta Navidad
          </p>
        </header>

        {gifts.length === 0 ? (
          <div className="xmas-panel mx-auto flex max-w-xl flex-col items-center gap-3 px-6 py-14 text-center">
            <TreePineIcon className="size-10 text-xmas-red" strokeWidth={1.4} />
            <div>
              <p className="font-serif-display text-xl font-semibold">
                Esta lista todavía está vacía
              </p>
              <p className="mt-1 text-sm text-xmas-ink/65">
                Agregá el primer regalo que le gustaría recibir.
              </p>
            </div>
            <Button onClick={() => void openCreate()} className="mt-1">
              <PlusIcon />
              Agregar regalo
            </Button>
          </div>
        ) : (
          <div className="grid auto-rows-[380px] grid-flow-row-dense grid-cols-1 gap-3 sm:auto-rows-[340px] sm:grid-cols-2 sm:gap-4 lg:auto-rows-[330px] lg:grid-cols-3">
            {gifts.map((gift, index) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                dayNumber={index + 1}
                large={GIFT_SPANS[index % GIFT_SPANS.length].includes('row-span-2')}
                className={GIFT_SPANS[index % GIFT_SPANS.length]}
                onEdit={() => void openEdit(gift)}
                onDelete={() => setDeletingGift(gift)}
                onMoveUp={() => void handleMove(gift, -1)}
                onMoveDown={() => void handleMove(gift, 1)}
                canMoveUp={index > 0}
                canMoveDown={index < gifts.length - 1}
              />
            ))}
          </div>
        )}

        <footer className="mt-14 flex flex-col items-center gap-1 text-center">
          <p className="font-script text-4xl text-xmas-cream">¡Feliz Navidad!</p>
          <p className="xmas-eyebrow flex items-center gap-1.5">
            <SnowflakeIcon className="size-3" />
            Los cambios se guardan al instante
          </p>
        </footer>
      </div>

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

      <ConfirmDelete
        open={deletingMember}
        onOpenChange={setDeletingMember}
        title={`Eliminar a ${member.name}?`}
        description="Se borra su lista y todos sus regalos. No se puede deshacer."
        onConfirm={() => void handleDeleteMember()}
      />
    </div>
  )
}
