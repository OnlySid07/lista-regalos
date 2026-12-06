import { normalizeUrl } from './slug'

export type OgInfo = {
  image: string | null
  title: string | null
  description: string | null
  price: number | null
  siteName: string | null
}

const EMPTY: OgInfo = {
  image: null,
  title: null,
  description: null,
  price: null,
  siteName: null,
}

/** Titulos tipicos de paginas anti-bot: no sirven como nombre del regalo */
const BOT_CHALLENGE =
  /too many requests|access denied|just a moment|are you a robot|checking your browser|attention required|enable javascript|request unsuccessful|forbidden/i

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null
  const n = Number(String(value).replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

/** "Amazon.com: Producto horriblemente largo : Electronics" -> "Producto horriblemente largo" */
export function cleanTitle(raw: string | null): string | null {
  if (!raw) return null
  let title = raw.replace(/\s+/g, ' ').trim()
  // Prefijo tipo "Amazon.com: " o "MercadoLibre: "
  title = title.replace(/^[A-Za-z0-9.-]+\.(?:com|co|net|org|mx|us|es|com\.co):\s*/i, '')
  // Sufijo tipo " : Electronics" o " | Tienda"
  title = title.replace(/\s*[:|]\s*[^:|]{1,24}$/, (match, suffix) =>
    /electronics|productos|home|shop|store|amazon|tienda|marketplace/i.test(suffix) ? '' : match,
  )
  if (title.length > 90) {
    title = `${title.slice(0, 87).replace(/[\s,;:-]+$/, '')}...`
  }
  return title || null
}

/** Captura de la pagina como imagen de referencia (funciona con sitios anti-bot) */
export function screenshotUrl(url: string): string {
  return `https://image.thum.io/get/width/900/crop/700/noanimate/${url}`
}

/**
 * Resuelve la imagen de referencia de un link de producto.
 * 1) Middleware local del dev server (/api/og-image): trae la foto real del producto,
 *    el titulo y el precio.
 * 2) Si el sitio no expone esa info (o bloquea bots), se usa una captura de la pagina.
 */
export async function fetchOgInfo(rawUrl: string): Promise<OgInfo> {
  const url = normalizeUrl(rawUrl)
  if (!url) return EMPTY

  const local = await tryLocalProxy(url)
  if (local) {
    return { ...local, image: local.image ?? screenshotUrl(url) }
  }

  return { ...EMPTY, image: screenshotUrl(url) }
}

async function tryLocalProxy(url: string): Promise<OgInfo | null> {
  try {
    const res = await fetch(`/api/og-image?url=${encodeURIComponent(url)}`)
    if (!res.ok) return null
    const data = (await res.json()) as Record<string, unknown>
    if (!data) return null

    const rawTitle = typeof data.title === 'string' ? data.title : null
    if (rawTitle && BOT_CHALLENGE.test(rawTitle)) return null
    if (!data.image && !rawTitle) return null

    return {
      image: typeof data.image === 'string' ? data.image : null,
      title: cleanTitle(rawTitle),
      description: typeof data.description === 'string' ? data.description : null,
      price: toNumber(data.price),
      siteName: typeof data.siteName === 'string' ? data.siteName : null,
    }
  } catch {
    return null
  }
}
