import { useCallback, useEffect, useState } from 'react'
import { GiftIcon, Loader2Icon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useAdmin } from '@/components/admin-provider'
import { ConfirmDelete } from '@/components/confirm-delete'
import { MemberCard } from '@/components/member-card'
import { MemberDialog } from '@/components/member-dialog'
import { ThemeToggle } from '@/components/theme-toggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { deleteMember, listGiftCounts, listMembers } from '@/lib/db'
import { isSupabaseConfigured } from '@/lib/supabase'
import type { Member } from '@/lib/types'

export default function Home() {
  const [members, setMembers] = useState<Member[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Member | null>(null)
  const [deleting, setDeleting] = useState<Member | null>(null)
  const { requestAdmin } = useAdmin()

  const load = useCallback(async () => {
    try {
      setError(null)
      const [memberList, giftCounts] = await Promise.all([listMembers(), listGiftCounts()])
      setMembers(memberList)
      setCounts(giftCounts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las listas')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = async () => {
    if (!(await requestAdmin())) return
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = async (member: Member) => {
    if (!(await requestAdmin())) return
    setEditing(member)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await deleteMember(deleting.id)
      toast.success(`${deleting.name} eliminado`)
      setDeleting(null)
      void load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar')
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <GiftIcon className="size-5" />
            <h1 className="text-2xl font-semibold tracking-tight">Listas de regalos</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Cada integrante tiene su propio link. Copialo y compartilo con la familia.
          </p>
          <Badge variant="outline" className="mt-1 w-fit">
            {isSupabaseConfigured ? 'Conectado a Supabase' : 'Modo local (localStorage)'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button onClick={openCreate}>
            <PlusIcon />
            Integrante
          </Button>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2Icon className="text-muted-foreground size-6 animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 text-sm">
          <p className="font-medium">No se pudieron cargar las listas</p>
          <p className="text-muted-foreground mt-1">{error}</p>
        </div>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <GiftIcon className="text-muted-foreground size-8" />
          <div>
            <p className="font-medium">Todavia no hay integrantes</p>
            <p className="text-muted-foreground text-sm">
              Agrega al primero y comparti su link.
            </p>
          </div>
          <Button onClick={openCreate}>
            <PlusIcon />
            Agregar integrante
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              giftCount={counts[member.id] ?? 0}
              onEdit={() => void openEdit(member)}
              onDelete={() => setDeleting(member)}
            />
          ))}
        </div>
      )}

      <MemberDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        member={editing}
        existingSlugs={members.map((m) => m.slug)}
        onSaved={() => void load()}
      />

      <ConfirmDelete
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Eliminar a ${deleting?.name ?? ''}?`}
        description="Se borra su lista y todos sus regalos. No se puede deshacer."
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
