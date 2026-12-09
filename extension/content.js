// Hoja de inventario actual. Dentro de ella cada pestaña se lee por su gid, que no cambia
// aunque la renombren o la muevan de lugar.
const SHEET_ID = '19UUn_Ix3bUbmxMijxxrUHIMRxdVE2VfVqW1rdQixndE'

// name: como se muestra en el dashboard · gid: id de la pestaña en SHEET_ID
// aliases: nombres a probar si se abre OTRA hoja (los gid solo valen en SHEET_ID)
const TABS_A_SINCRONIZAR = [
  { name: 'JEEP', gid: '2133352044' },
  { name: 'MAINSTREAM', gid: '401865062' },
  { name: 'LCV', gid: '172843201' },
  { name: 'TRANSITO IMA/ AMSA', gid: '734985807' },
  { name: 'LEAPMOTOR', gid: '427577979' },
  { name: 'LIQUIDACION STELLANTIS', gid: '799192468', aliases: ['LIQUIDACION STELLANTIS', 'LIQUIDACION'] },
  { name: 'TURBOFIN', gid: '1116118093' },
  { name: 'DEMOS VTA ENERO', gid: '653678107' },
]

function getSpreadsheetId() {
  const match = window.location.href.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)
  return match ? match[1] : null
}

async function fetchCsv(spreadsheetId, query) {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&${query}`
    const res = await fetch(url)
    if (!res.ok) return null
    const csv = await res.text()
    return csv.trim() ? csv : null
  } catch (e) {
    return null // silencioso — fallo de red
  }
}

async function syncInventario() {
  const spreadsheetId = getSpreadsheetId()
  if (!spreadsheetId) return

  const results = []
  const seen = new Set()

  for (const { name, gid, aliases } of TABS_A_SINCRONIZAR) {
    const queries = spreadsheetId === SHEET_ID && gid
      ? [`gid=${gid}`]
      : (aliases ?? [name]).map((n) => `sheet=${encodeURIComponent(n)}`)
    for (const query of queries) {
      const csv = await fetchCsv(spreadsheetId, query)
      // Si la pestaña no existe, Google regresa la PRIMERA hoja en su lugar.
      // Un CSV idéntico a otro ya sincronizado significa eso: se descarta.
      if (!csv || seen.has(csv)) continue
      seen.add(csv)
      results.push({ name, csv })
      break
    }
  }

  if (results.length === 0) return

  chrome.runtime.sendMessage({ type: 'SYNC_INVENTARIO', tabs: results, spreadsheetId })
}

// Espera 4 segundos a que Google Sheets cargue completamente, luego sincroniza
setTimeout(syncInventario, 4000)
