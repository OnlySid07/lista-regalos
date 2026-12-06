import { useState } from 'react'
import { ExternalLinkIcon, GiftIcon, ImageOffIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPrice } from '@/lib/format'
import type { Gift } from '@/lib/types'

type GiftCardProps = {
  gift: Gift
  onEdit?: () => void
  onDelete?: () => void
}

export function GiftCard({ gift, onEdit, onDelete }: GiftCardProps) {
  const [imageBroken, setImageBroken] = useState(false)
  const price = formatPrice(gift.price)

  return (
    <div className="group bg-card flex h-full flex-col overflow-hidden rounded-xl border shadow-sm transition-shadow hover:shadow-md">
      <div className="bg-muted relative aspect-4/3 w-full overflow-hidden">
        {gift.imageUrl && !imageBroken ? (
          <img
            src={gift.imageUrl}
            alt={gift.title}
            loading="lazy"
            onError={() => setImageBroken(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="text-muted-foreground flex h-full w-full flex-col items-center justify-center gap-2">
            {imageBroken ? <ImageOffIcon className="size-6" /> : <GiftIcon className="size-6" />}
            <span className="text-xs">Sin imagen</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="leading-snug font-medium">{gift.title}</h3>
          {price ? <Badge variant="secondary">{price}</Badge> : null}
        </div>

        {gift.note ? (
          <p className="text-muted-foreground line-clamp-3 text-sm">{gift.note}</p>
        ) : (
          <span />
        )}

        <div className="mt-auto flex items-center gap-2 pt-2">
          {gift.url ? (
            <Button asChild variant="outline" size="sm" className="flex-1">
              <a href={gift.url} target="_blank" rel="noreferrer noopener">
                Ver regalo
                <ExternalLinkIcon />
              </a>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="flex-1" disabled>
              Sin link
            </Button>
          )}

          {onEdit ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onEdit}
              aria-label={`Editar ${gift.title}`}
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
              aria-label={`Eliminar ${gift.title}`}
              className="text-destructive hover:text-destructive"
            >
              <Trash2Icon />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
