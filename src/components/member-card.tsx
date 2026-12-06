import { Link } from 'react-router-dom'
import { ArrowRightIcon, SnowflakeIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Member } from '@/lib/types'

type MemberCardProps = {
  member: Member
  giftCount: number
  dayNumber?: number
  large?: boolean
  className?: string
}

export function MemberCard({
  member,
  giftCount,
  dayNumber = 1,
  large = false,
  className,
}: MemberCardProps) {
  return (
    <article className={cn('stamp', className)}>
      <div className="stamp-inner relative p-3">
        <SnowflakeIcon
          aria-hidden
          strokeWidth={1}
          className="stamp-illustration pointer-events-none absolute -right-7 -bottom-8 size-32 rotate-12 sm:size-40"
        />

        <div className="relative z-10 flex items-start justify-between gap-2">
          <span className="stamp-day">{String(dayNumber).padStart(2, '0')}</span>
          <span className="xmas-tag">
            {giftCount} {giftCount === 1 ? 'regalo' : 'regalos'}
          </span>
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-1 py-2 text-center">
          <h3
            title={member.name}
            className={cn(
              'font-serif-display line-clamp-2 leading-[0.95] font-semibold tracking-tight text-balance break-words text-xmas-ink',
              large ? 'text-[2.3rem] sm:text-[2.9rem]' : 'text-[1.55rem] sm:text-[1.85rem]',
            )}
          >
            {member.name}
          </h3>
          <span aria-hidden className="mt-2 h-px w-8 bg-xmas-ink/25" />
        </div>

        <div className="relative z-10">
          <Link
            to={`/lista/${member.slug}`}
            className="xmas-card-button"
            aria-label={`Ver la lista de ${member.name}`}
          >
            Ver lista
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
