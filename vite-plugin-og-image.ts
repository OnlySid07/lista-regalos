import type { Plugin } from 'vite'

/**
 * Middleware de desarrollo: /api/og-image?url=...
 * Descarga la pagina del producto en el servidor (sin CORS) y extrae
 * la imagen de referencia, el titulo y el precio.
 */
const PRIVATE_HOST =
  /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|metadata\.)/i

const HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'accept-language': 'es-CO,es;q=0.9,en;q=0.8',
  'upgrade-insecure-requests': '1',
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

function metaMap(html: string): Map<string, string> {
  const map = new Map<string, string>()
  const tags = html.match(/<meta\b[^>]*>/gi) ?? []
  for (const tag of tags) {
    const key = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase()
    const content = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1]
    if (key && content !== undefined && !map.has(key)) {
      map.set(key, decodeEntities(content).trim())
    }
  }
  return map
}

function firstMeta(map: Map<string, string>, keys: string[]): string | null {
  for (const key of keys) {
    const value = map.get(key)
    if (value) return value
  }
  return null
}

/** Recorre los nodos JSON-LD de la pagina buscando imagen y precio */
function fromJsonLd(html: string): { image: string | null; price: number | null } {
  let image: string | null = null
  let price: number | null = null

  const scripts =
    html.match(/<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) ?? []

  for (const script of scripts) {
    const raw = script.replace(/^[\s\S]*?>/, '').replace(/<\/script>$/i, '').trim()
    if (!raw) continue
    try {
      const parsed = JSON.parse(raw)
      const nodes = Array.isArray(parsed) ? parsed : (parsed?.['@graph'] ?? [parsed])
      for (const node of nodes) {
        if (!image) {
          const raw2 = node?.image
          const candidates = Array.isArray(raw2) ? raw2 : raw2 ? [raw2] : []
          for (const candidate of candidates) {
            const url = typeof candidate === 'string' ? candidate : candidate?.url
            if (typeof url === 'string' && url) {
              image = url
              break
            }
          }
        }
        if (price === null) {
          const offers = node?.offers
          const list = Array.isArray(offers) ? offers : offers ? [offers] : []
          for (const offer of list) {
            const value = Number(offer?.price ?? offer?.lowPrice ?? offer?.highPrice)
            if (Number.isFinite(value) && value > 0) {
              price = value
              break
            }
          }
        }
      }
    } catch {
      // JSON-LD invalido: se ignora
    }
  }

  return { image, price }
}

/**
 * Amazon (y varias tiendas con el mismo CMS) no exponen og:image,
 * pero sí un mapa de imagenes en data-a-dynamic-image o el id landingImage.
 */
function fromDynamicImage(html: string): string | null {
  const attribute = html.match(/data-a-dynamic-image\s*=\s*["']([^"']+)["']/i)?.[1]
  if (attribute) {
    try {
      const map = JSON.parse(decodeEntities(attribute)) as Record<string, [number, number]>
      let best: string | null = null
      let bestSize = 0
      for (const [url, size] of Object.entries(map)) {
        const width = Array.isArray(size) ? Number(size[0]) : 0
        if (width > bestSize) {
          best = url
          bestSize = width
        }
      }
      if (best) return best
    } catch {
      // JSON invalido: se ignora
    }
  }

  const landing = html.match(/<img[^>]+id\s*=\s*["']landingImage["'][^>]*>/i)?.[0]
  if (landing) {
    const src = landing.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]
    if (src) return decodeEntities(src)
  }

  return null
}

/** Amazon y similares: el precio en <span class="a-offscreen">$1.099,00</span> */
function fromOffscreenPrice(html: string): number | null {
  const matches = html.match(/class\s*=\s*["'][^"']*a-offscreen[^"']*["'][^>]*>\s*([^<]{1,40})</gi)
  for (const match of matches ?? []) {
    const value = match.replace(/[^\d.,]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }
  return null
}

function titleFromHtml(html: string): string | null {
  const raw = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
  if (!raw) return null
  const text = decodeEntities(raw.replace(/\s+/g, ' ').trim())
  return text || null
}

function resolveUrl(candidate: string, base: string): string | null {
  try {
    return new URL(candidate, base).href
  } catch {
    return null
  }
}

export function ogImagePlugin(): Plugin {
  return {
    name: 'lista-regalos:og-image',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/og-image')) return next()

        try {
          const requestUrl = new URL(req.url, 'http://localhost')
          const target = requestUrl.searchParams.get('url')
          if (!target) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Falta el parametro url' }))
            return
          }

          let parsed: URL
          try {
            parsed = new URL(target)
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'URL invalida' }))
            return
          }

          if (!/^https?:$/.test(parsed.protocol) || PRIVATE_HOST.test(parsed.hostname)) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'URL no permitida' }))
            return
          }

          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), 12_000)
          const response = await fetch(parsed.href, {
            headers: HEADERS,
            signal: controller.signal,
            redirect: 'follow',
          })
          clearTimeout(timer)

          const contentType = response.headers.get('content-type') ?? ''
          if (!contentType.includes('text/html')) {
            res.statusCode = 415
            res.end(JSON.stringify({ error: 'La URL no devuelve HTML' }))
            return
          }

          const html = await response.text()
          const finalUrl = response.url || parsed.href
          const meta = metaMap(html)
          const jsonLd = fromJsonLd(html)

          const rawImage =
            firstMeta(meta, [
              'og:image',
              'og:image:secure_url',
              'og:image:url',
              'twitter:image',
              'twitter:image:src',
            ]) ??
            html.match(/<link[^>]+rel\s*=\s*["'][^"']*image_src[^"']*["'][^>]*>/i)?.[0]?.match(
              /href\s*=\s*["']([^"']+)["']/i,
            )?.[1] ??
            jsonLd.image ??
            fromDynamicImage(html)

          const image = rawImage ? resolveUrl(rawImage, finalUrl) : null

          const priceMeta = firstMeta(meta, [
            'product:price:amount',
            'og:price:amount',
            'price',
          ])
          const priceFromMeta = priceMeta ? Number(priceMeta) : null
          const price =
            priceFromMeta !== null && Number.isFinite(priceFromMeta) && priceFromMeta > 0
              ? priceFromMeta
              : (jsonLd.price ?? fromOffscreenPrice(html))
          const numericPrice = price !== null && Number.isFinite(price) && price > 0 ? price : null

          res.setHeader('content-type', 'application/json')
          res.end(
            JSON.stringify({
              image,
              title: firstMeta(meta, ['og:title', 'twitter:title']) ?? titleFromHtml(html),
              description: firstMeta(meta, ['og:description', 'description', 'twitter:description']),
              price: numericPrice,
              siteName: firstMeta(meta, ['og:site_name']),
            }),
          )
        } catch (error) {
          res.statusCode = 502
          res.end(
            JSON.stringify({
              error: error instanceof Error ? error.message : 'Error obteniendo la pagina',
            }),
          )
        }
      })
    },
  }
}
