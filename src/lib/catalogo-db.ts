import { MODELOS } from './fichas-data'
import { prisma } from './db'
import { getModelPhotos, type CatalogPhoto } from './catalog-photos'
import { parseInventarioForCatalog, type ModeloCatalogo, type TabData } from './catalogo-utils'

// Public pages must always render: on any DB hiccup we fall back to "no photos"
// (the branded image fallback covers it) instead of crashing the page.
export async function getCoverPhotos(): Promise<Record<string, string>> {
  try {
    const covers = await prisma.catalogPhoto.findMany({
      where: { versionId: null },
      orderBy: { order: 'asc' },
      select: { modelId: true, url: true },
    })
    const map: Record<string, string> = {}
    for (const c of covers) {
      if (!map[c.modelId]) map[c.modelId] = c.url
    }
    return map
  } catch {
    return {}
  }
}

export async function getModelPhotosSafe(modelId: string): Promise<CatalogPhoto[]> {
  try {
    return await getModelPhotos(modelId)
  } catch {
    return []
  }
}

/** Models to feature when there are no promotions: in stock first, photos first. */
export function pickDestacados(modelos: ModeloCatalogo[], covers: Record<string, string>, n: number): ModeloCatalogo[] {
  const score = (m: ModeloCatalogo) => (m.units > 0 ? 2 : 0) + (covers[m.ficha.id] ? 1 : 0)
  return [...modelos].sort((a, b) => score(b) - score(a) || b.units - a.units).slice(0, n)
}

export async function getCatalogData(): Promise<ModeloCatalogo[]> {
  try {
    const config = await prisma.inventarioConfig.findUnique({ where: { id: 'singleton' } })
    if (!config?.cachedCsv) {
      return MODELOS.map((ficha) => ({ ficha, units: 0, precioDesde: null, precioEspecial: null, listaDelEspecial: null, preciosPorVersion: {} }))
    }
    const tabs: TabData[] = JSON.parse(config.cachedCsv)
    return parseInventarioForCatalog(tabs, MODELOS)
  } catch {
    return MODELOS.map((ficha) => ({ ficha, units: 0, precioDesde: null, precioEspecial: null, listaDelEspecial: null, preciosPorVersion: {} }))
  }
}
