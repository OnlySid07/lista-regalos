import { useCallback, useEffect, useState } from 'react'
import { Loader2Icon, PlusIcon, TreePineIcon } from 'lucide-react'
import { useAdmin } from '@/components/admin-provider'
import { MemberCard } from '@/components/member-card'
import { MemberDialog } from '@/components/member-dialog'
import { Button } from '@/components/ui/button'
import { XmasFrame } from '@/components/xmas-frame'
import { listGiftCounts, listMembers } from '@/lib/db'
import type { Member } from '@/lib/types'

const MEMBER_SPANS = [
  'col-span-2 sm:row-span-2',
  'col-span-1',
  'col-span-1 sm:row-span-2',
  'col-span-1',
  'col-span-1',
  'col-span-2 sm:col-span-2',
  'col-span-1',
  'col-span-1',
  'col-span-1',
  'col-span-1',
] as const

export default function Home() {
  const [members, setMembers] = useState<Member[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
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
    setDialogOpen(true)
  }

  return (
    <div className="xmas-shell">
      <XmasFrame />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-10 pb-16 sm:px-10 sm:pt-14">
        <div className="mb-8 flex justify-end">
          <Button onClick={() => void openCreate()} className="rounded-full px-4">
            <PlusIcon />
            Nuevo integrante
          </Button>
        </div>

        <header className="mx-auto mb-10 max-w-3xl text-center">
          <p className="xmas-eyebrow text-balance">Intercambio de regalos · Edición navideña</p>
          <h1 className="font-script mt-2 text-[clamp(3.2rem,9vw,6.4rem)] leading-[0.82] text-balance text-xmas-cream drop-shadow-[0_3px_0_rgba(80,5,16,0.3)]">
            Amigo Secreto
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-xmas-cream/80 sm:text-base">
            Cada integrante tiene su lista de regalos para el amigo secreto. Entrá en una para
            verla y compartirla.
          </p>
          <div className="xmas-divider mt-6 text-[0.6rem] tracking-[0.5em]">✦ ✦ ✦</div>
        </header>

        {loading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4">
            <Loader2Icon className="size-8 animate-spin text-xmas-cream/80" />
            <p className="font-script text-3xl text-xmas-cream/90">Preparando las ventanitas...</p>
          </div>
        ) : error ? (
          <div className="xmas-panel mx-auto max-w-xl p-8 text-center">
            <p className="font-serif-display text-xl font-semibold">No se pudieron cargar las listas</p>
            <p className="mt-2 text-sm text-xmas-ink/65">{error}</p>
          </div>
        ) : members.length === 0 ? (
          <div className="xmas-panel mx-auto flex max-w-xl flex-col items-center gap-3 px-6 py-14 text-center">
            <TreePineIcon className="size-10 text-xmas-red" strokeWidth={1.4} />
            <div>
              <p className="font-serif-display text-xl font-semibold">Todavía no hay integrantes</p>
              <p className="mt-1 text-sm text-xmas-ink/65">
                Agregá al primero y compartí su link para empezar el intercambio.
              </p>
            </div>
            <Button onClick={() => void openCreate()} className="mt-1">
              <PlusIcon />
              Agregar integrante
            </Button>
          </div>
        ) : (
          <div className="grid auto-rows-[225px] grid-flow-row-dense grid-cols-2 gap-2.5 sm:auto-rows-[220px] sm:grid-cols-4 sm:gap-4 lg:auto-rows-[225px]">
            {members.map((member, index) => (
              <MemberCard
                key={member.id}
                member={member}
                giftCount={counts[member.id] ?? 0}
                dayNumber={index + 1}
                large={MEMBER_SPANS[index % MEMBER_SPANS.length].includes('row-span-2')}
                className={MEMBER_SPANS[index % MEMBER_SPANS.length]}
              />
            ))}

            <article className="stamp col-span-2 sm:col-span-3">
              <div className="stamp-inner stamp-inner-cream p-4 sm:p-5">
                <div className="flex h-full items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-xmas-ink/20 bg-white/45">
                    <TreePineIcon className="size-6 text-xmas-red" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-script text-3xl leading-none text-xmas-ink">
                      ¿Falta la tuya?
                    </p>
                    <p className="mt-1 text-xs text-xmas-ink/60">
                      Creá tu lista y compartí el link con la familia.
                    </p>
                  </div>
                  <Button onClick={() => void openCreate()} className="shrink-0">
                    <PlusIcon />
                    Crear lista
                  </Button>
                </div>
              </div>
            </article>
          </div>
        )}

        <footer className="mt-14 flex flex-col items-center gap-1 text-center">
          <p className="font-script text-4xl text-xmas-cream">¡Feliz Navidad!</p>
          <p className="xmas-eyebrow">Hecho con cariño para esta Navidad</p>
        </footer>
      </div>

      <MemberDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        member={null}
        existingSlugs={members.map((m) => m.slug)}
        onSaved={() => void load()}
      />
    </div>
  )
}
