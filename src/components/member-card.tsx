import { Link } from 'react-router-dom'
import { PencilIcon, Trash2Icon, UserRoundIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/copy-button'
import { initials } from '@/lib/format'
import type { Member } from '@/lib/types'

type MemberCardProps = {
  member: Member
  giftCount: number
  onEdit?: () => void
  onDelete?: () => void
}

export function MemberCard({ member, giftCount, onEdit, onDelete }: MemberCardProps) {
  const shareUrl = `${window.location.origin}/lista/${member.slug}`

  return (
    <div className="bg-card flex flex-col gap-4 rounded-xl border p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="bg-muted flex size-11 shrink-0 items-center justify-center rounded-full text-lg">
          {member.emoji ?? initials(member.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium">{member.name}</h3>
          <p className="text-muted-foreground truncate text-sm">
            /lista/{member.slug}
          </p>
        </div>
        <Badge variant="secondary" className="shrink-0">
          {giftCount} {giftCount === 1 ? 'regalo' : 'regalos'}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link to={`/lista/${member.slug}`}>
            <UserRoundIcon />
            Ver lista
          </Link>
        </Button>
        <CopyButton value={shareUrl} size="icon-sm" label="Copiar link" />
        {onEdit ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
            aria-label={`Editar ${member.name}`}
          >
            <PencilIcon />
          </Button>
        ) : null}
        {onDelete ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onDelete}
            aria-label={`Eliminar ${member.name}`}
            className="text-destructive hover:text-destructive"
          >
            <Trash2Icon />
          </Button>
        ) : null}
      </div>
    </div>
  )
}
