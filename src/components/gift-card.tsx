import { useState } from 'react'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BellIcon,
  CandyCaneIcon,
  ChurchIcon,
  CookieIcon,
  ExternalLinkIcon,
  GiftIcon,
  HeartIcon,
  ImageOffIcon,
  PackageIcon,
  PartyPopperIcon,
  PencilIcon,
  SnowflakeIcon,
  SparklesIcon,
  StarIcon,
  Trash2Icon,
  TreePineIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Gift } from '@/lib/types'

const DAY_ICONS = [
  GiftIcon,
  StarIcon,
  TreePineIcon,
  SnowflakeIcon,
  CandyCaneIcon,
  BellIcon,
  CookieIcon,
  HeartIcon,
  SparklesIcon,
  PackageIcon,
  PartyPopperIcon,
  ChurchIcon,
]

type GiftCardProps = {
  gift: Gift
  dayNumber?: number
  large?: boolean
  className?: string
  onEdit?: () => void
  onDelete?: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
  canMoveUp?: boolean
  canMoveDown?: boolean
}

export function GiftCard({
  gift,
  dayNumber = 1,
  large = false,
  className,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true,
}: GiftCardProps) {
  const [imageBroken, setImageBroken] = useState(false)
  const price = formatPrice(gift.price)
  const IllustrationIcon = DAY_ICONS[(dayNumber - 1) % DAY_ICONS.length]

  return (
    <article className={cn('stamp group/card', className)}>
      <div className="stamp-inner relative p-3">
        <div className="relative z-10 flex items-start justify-between gap-2">
          <span className="stamp-day">{String(dayNumber).padStart(2, '0')}</span>
          {price ? <span className="xmas-tag max-w-[70%] truncate">{price}</span> : null}
        </div>

        <div className="relative my-2.5 flex min-h-24 flex-1 items-center justify-center overflow-hidden rounded-[2px] border border-xmas-ink/20 bg-xmas-cream/45 bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.6),transparent_58%)] p-1.5">
          {gift.imageUrl && !imageBroken ? (
            <img
              src={gift.imageUrl}
              alt={gift.title}
              loading="lazy"
              onError={() => setImageBroken(true)}
              className="h-full w-full object-contain transition-transform duration-500 group-hover/card:scale-[1.03]"
            />
          ) : (
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.55),transparent_58%)]">
              <SnowflakeIcon
                aria-hidden
                strokeWidth={0.8}
                className="stamp-illustration absolute -right-4 -bottom-4 size-24 rotate-12"
              />
              {imageBroken ? (
                <ImageOffIcon
                  className={large ? 'size-16 text-xmas-ink/30' : 'size-8 text-xmas-ink/30'}
                  strokeWidth={1.4}
                />
              ) : (
                <IllustrationIcon
                  className={cn(
                    'text-xmas-ink/40',
                    large ? 'size-16 sm:size-20' : 'size-9 sm:size-10',
                  )}
                  strokeWidth={1.1}
                />
              )}
            </div>
          )}
        </div>

        <div className="relative z-10 mt-auto">
          <h3
            className={cn(
              'font-serif-display line-clamp-2 leading-[1.08] font-semibold tracking-tight break-words text-xmas-ink',
              large ? 'text-[1.5rem] sm:text-[1.8rem]' : 'text-[1.05rem] sm:text-[1.15rem]',
            )}
          >
            {gift.title}
          </h3>
          {gift.note ? (
            <p className="stamp-note mt-1 line-clamp-1 text-[0.66rem] leading-snug">{gift.note}</p>
          ) : null}

          <div className="mt-1.5 flex items-center gap-0">
            {gift.url ? (
              <a
                href={gift.url}
                target="_blank"
                rel="noreferrer noopener"
                className="stamp-card-link mr-auto"
              >
                Ver
                <ExternalLinkIcon className="size-3" />
              </a>
            ) : (
              <span className="stamp-note mr-auto text-[0.6rem] font-semibold tracking-[0.12em] uppercase">
                Sin link
              </span>
            )}

            <div className="flex items-center gap-0 rounded-full bg-xmas-cream/60 p-0.5">
              {onMoveUp ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Subir en la lista"
                  disabled={!canMoveUp}
                  onClick={onMoveUp}
                >
                  <ArrowUpIcon />
                </Button>
              ) : null}
              {onMoveDown ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Bajar en la lista"
                  disabled={!canMoveDown}
                  onClick={onMoveDown}
                >
                  <ArrowDownIcon />
                </Button>
              ) : null}
              {onEdit ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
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
                  size="icon-xs"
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
      </div>
    </article>
  )
}
