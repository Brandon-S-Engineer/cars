import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

// old tab name → new tab name
const RENAMED_TABS: Record<string, string> = {
  LIQUIDACION: 'LIQUIDACION STELLANTIS',
}

const schema = z.object({
  tabs: z.array(z.object({ name: z.string(), csv: z.string().min(1) })).min(1),
  spreadsheetId: z.string().optional(),
})

function parseCSV(csv: string): string[][] {
  const rows: string[][] = []
  const lines = csv.split('\n')
  for (const line of lines) {
    if (!line.trim()) continue
    const cells: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++ }
        else inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        cells.push(current.trim()); current = ''
      } else {
        current += char
      }
    }
    cells.push(current.trim())
    rows.push(cells)
  }
  return rows
}

// Inventory header rows always carry at least one of these column titles.
const HEADER_HINT = /\bvin\b|descripci|cepos/i

/** Index of the inventory header row within the first rows, or -1 if this isn't inventory. */
function findHeaderRow(rows: string[][]): number {
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    if (rows[i].some((c) => HEADER_HINT.test(c) && c.length < 60)) return i
  }
  return -1
}

export async function POST(req: Request) {
  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: CORS })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400, headers: CORS })
  }

  let totalRows = 0
  const rejected: string[] = []

  const tabsData = parsed.data.tabs.flatMap(({ name, csv }) => {
    const rows = parseCSV(csv)
    // Only accept something that looks like an inventory sheet. When a tab name doesn't
    // exist, Google silently returns the spreadsheet's FIRST sheet instead — which has been
    // an unrelated form with a customer's personal data. Never store that.
    const startRow = findHeaderRow(rows)
    if (startRow < 0) {
      rejected.push(name)
      return []
    }

    const headers = rows[startRow] ?? []
    // Some tabs (TRANSITO) repeat the header row further down — drop those copies
    const headerKey = headers.join('|')
    const dataRows = rows.slice(startRow + 1).filter((r) => r.some((c) => c.trim()) && r.join('|') !== headerKey)
    totalRows += dataRows.length

    return [{ name, headers, rows: dataRows }]
  })

  if (tabsData.length === 0) {
    return NextResponse.json({ ok: false, rejected }, { status: 422, headers: CORS })
  }

  const spreadsheetId = parsed.data.spreadsheetId ?? 'extension-sync'

  // Merge with whatever's already cached — an older browser/extension copy that doesn't
  // know about a newly added tab should never be able to wipe it out by syncing a partial list.
  const existing = await prisma.inventarioConfig.findUnique({ where: { id: 'singleton' } })
  let mergedTabs = tabsData
  if (existing?.cachedCsv) {
    try {
      const prevTabs: { name: string; headers: string[]; rows: string[][] }[] = JSON.parse(existing.cachedCsv)
      const incomingNames = new Set(tabsData.map((t) => t.name))
      // A tab that was renamed shouldn't linger in the cache under its old name
      const superseded = new Set(Object.entries(RENAMED_TABS).filter(([, to]) => incomingNames.has(to)).map(([from]) => from))
      const preserved = prevTabs.filter((t) => !incomingNames.has(t.name) && !superseded.has(t.name))
      mergedTabs = [...preserved, ...tabsData]
    } catch {
      // old/invalid cache format — fall back to just the new sync
    }
  }

  await prisma.inventarioConfig.upsert({
    where: { id: 'singleton' },
    create: {
      id: 'singleton',
      spreadsheetId,
      cachedCsv: JSON.stringify(mergedTabs),
      lastSyncAt: new Date(),
    },
    update: {
      ...(parsed.data.spreadsheetId ? { spreadsheetId } : {}),
      cachedCsv: JSON.stringify(mergedTabs),
      lastSyncAt: new Date(),
    },
  })

  return NextResponse.json({ ok: true, rows: totalRows, rejected }, { headers: CORS })
}
