import { useState } from 'react'
import { CheckIcon, Link2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type CopyButtonProps = {
  value: string
  label?: string
  className?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'icon' | 'icon-xs' | 'icon-sm'
}

export function CopyButton({
  value,
  label = 'Copiar link',
  className,
  variant = 'outline',
  size = 'sm',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success('Link copiado')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('No se pudo copiar. Copialo manualmente.')
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={copy}
      className={cn(className)}
      aria-label={label}
    >
      {copied ? <CheckIcon /> : <Link2Icon />}
      {size === 'icon' || size === 'icon-xs' || size === 'icon-sm' ? null : label}
    </Button>
  )
}
