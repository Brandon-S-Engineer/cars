import Link from 'next/link'
import WaIcon from '@/components/public/wa-icon'
import UtilityBar from '@/components/public/utility-bar'
import PublicNav from '@/components/public/public-nav'
import PublicFooter from '@/components/public/public-footer'
import FloatingWhatsApp from '@/components/public/floating-whatsapp'
import { getCatalogData, getCoverPhotos, pickDestacados } from '@/lib/catalogo-db'
import { formatMXN, waUrl } from '@/lib/catalogo-utils'
import ModelImage from '@/components/public/model-image'

export const dynamic = 'force-dynamic'

const WA_GENERAL = 'Hola Edith, vi tu sitio y quiero que me asesores para escoger mi próximo auto.'

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

export default async function LandingPage() {
  const [modelos, covers] = await Promise.all([getCatalogData(), getCoverPhotos()])
  const promociones = modelos.filter((m) => m.units > 0 && m.precioEspecial !== null)
  // Never leave the showcase empty: no promos this month → featured in-stock models.
  const hayPromos = promociones.length > 0
  const showcase = hayPromos ? promociones : pickDestacados(modelos, covers, 3)

  // Hero: a promo with a photo, else the best-stocked model with a photo, else anything.
  const destacado = promociones.find((m) => covers[m.ficha.id]) ?? pickDestacados(modelos, covers, 1)[0]
  const destacadoPrecio = destacado ? destacado.precioEspecial ?? destacado.precioDesde : null
  const now = new Date()
  const mesAnio = `${MESES[now.getMonth()]} ${now.getFullYear()}`

  return (
    <div className='font-hanken bg-paper text-ink'>
      <UtilityBar />
      <PublicNav />

      <main>
        {/* ── HERO ──────────────────────────────────────────────────────────── */}
        <section className='relative overflow-hidden'>
          <div className='max-w-[1200px] mx-auto px-5 pt-12 pb-14 lg:pt-16 lg:pb-20 grid lg:grid-cols-12 gap-10 items-center'>
            <div className='lg:col-span-6'>
              <span className='inline-flex items-center gap-2 bg-azul-50 text-azul-800 border border-azul-100 rounded-full px-3 py-1.5 text-[13px] font-semibold'>Jeep · RAM · Fiat · Peugeot · Dodge</span>

              <h1 className='mt-5 font-display font-extrabold text-[40px] sm:text-[52px] leading-[0.98] tracking-tight'>
                Tu próximo auto —<br />
                <span className='text-azul-700'>acompañado en cada paso</span>.
              </h1>

              <p className='mt-5 text-[18px] text-muted-warm max-w-[34rem]'>Soy Edith Soria. Te muestro modelos, versiones y precios de cinco marcas, y te acompaño de principio a fin. Como debe ser.</p>

              <div className='mt-7 flex flex-wrap items-center gap-3'>
                <a
                  href={waUrl(WA_GENERAL)}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-2.5 bg-wa hover:bg-wa-dark text-white font-semibold text-[17px] px-6 h-14 rounded-full transition-colors shadow-lg'>
                  <WaIcon size={24} />
                  Escríbeme por WhatsApp
                </a>
                <Link
                  href='/catalogo'
                  className='inline-flex items-center gap-2 border border-ink/15 hover:border-ink/40 text-ink font-semibold text-[17px] px-6 h-14 rounded-full transition-colors'>
                  Explorar catálogo
                  <svg
                    viewBox='0 0 24 24'
                    width='20'
                    height='20'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'>
                    <path d='M5 12h14M13 6l6 6-6 6' />
                  </svg>
                </Link>
              </div>

              {/* Stats */}
              <div className='mt-9 grid grid-cols-3 gap-5 max-w-md'>
                <div>
                  <div className='font-display font-extrabold text-[28px] text-azul-800 leading-none'>5</div>
                  <div className='text-[13px] text-muted-warm mt-1.5'>
                    marcas en un
                    <br />
                    solo lugar
                  </div>
                </div>
                <div>
                  <div className='font-display font-extrabold text-[28px] text-azul-800 leading-none'>40+</div>
                  <div className='text-[13px] text-muted-warm mt-1.5'>
                    versiones con
                    <br />
                    specs completas
                  </div>
                </div>
                <div>
                  <div className='font-display font-extrabold text-[28px] text-azul-800 leading-none'>&lt;5 min</div>
                  <div className='text-[13px] text-muted-warm mt-1.5'>
                    tiempo en que
                    <br />
                    te respondo
                  </div>
                </div>
              </div>
            </div>

            {/* Visual */}
            <div className='lg:col-span-6'>
              <div className='relative'>
                {destacado ? (
                  <Link
                    href={`/catalogo/${destacado.ficha.id}`}
                    className='block rounded-3xl aspect-[4/3] overflow-hidden border border-line'>
                    <ModelImage
                      src={covers[destacado.ficha.id] ?? null}
                      alt={`${destacado.ficha.marca} ${destacado.ficha.modelo} ${destacado.ficha.año}`}
                      marca={destacado.ficha.marca}
                      modelo={`${destacado.ficha.modelo} ${destacado.ficha.año}`}
                    />
                  </Link>
                ) : (
                  <div className='rounded-3xl aspect-[4/3] overflow-hidden border border-line'>
                    <ModelImage src={null} alt='Autos nuevos' marca='Jeep · RAM · Fiat · Peugeot · Dodge' modelo='Tu próximo auto' />
                  </div>
                )}

                {/* Floating card — featured model */}
                {destacado && (
                  <Link
                    href={`/catalogo/${destacado.ficha.id}`}
                    className='absolute -left-3 sm:-left-5 bottom-6 bg-white rounded-2xl border border-line shadow-xl p-4 w-[230px] hover:shadow-2xl transition-shadow'>
                    <div className='text-[12px] font-semibold text-azul-700'>{destacado.precioEspecial !== null ? '★ Promoción del mes' : '★ Destacado del mes'}</div>
                    <div className='mt-1.5 font-display font-bold text-[16px] leading-tight text-ink'>
                      {destacado.ficha.marca} {destacado.ficha.modelo} {destacado.ficha.año}
                    </div>
                    <div className='text-[13px] text-muted-warm'>
                      {destacado.ficha.versiones.length} {destacado.ficha.versiones.length === 1 ? 'versión' : 'versiones'}
                      {destacado.units > 0 ? ' · disponible hoy' : ''}
                    </div>
                    <div className='mt-2 font-display font-extrabold text-azul-800 text-[18px]'>{destacadoPrecio ? `desde ${formatMXN(destacadoPrecio)}` : 'Precio a consultar'}</div>
                  </Link>
                )}

                {/* Floating card — Edith */}
                <div className='absolute -right-2 sm:-right-4 -top-4 bg-white rounded-2xl border border-line shadow-xl p-3 flex items-center gap-3 w-[210px]'>
                  <div className='rounded-full w-12 h-12 shrink-0 grid place-items-center bg-azul-800 text-white font-display font-extrabold text-[16px]'>ES</div>
                  <div className='leading-tight'>
                    <div className='font-semibold text-[14px] text-ink'>Te atiende Edith</div>
                    <div className='text-[12px] text-muted-warm'>en persona, no un bot</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── MARCAS ─────────────────────────────────────────────────────────── */}
        <section className='border-y border-line bg-sand/60'>
          <div className='max-w-[1200px] mx-auto px-5 py-7'>
            <div className='flex items-center justify-between flex-wrap gap-4'>
              <span className='text-[13px] uppercase tracking-[0.18em] text-muted-warm font-semibold'>Trabajo estas 5 marcas</span>
              <div className='grid grid-cols-5 gap-3 sm:gap-6 flex-1 max-w-[640px]'>
                {['JEEP', 'RAM', 'FIAT', 'PEUGEOT', 'DODGE'].map((marca) => (
                  <Link
                    key={marca}
                    href={`/catalogo?marca=${marca.toLowerCase()}`}
                    className='group text-center'>
                    <span className='block font-display font-extrabold text-[18px] sm:text-[22px] tracking-tight text-ink/75 group-hover:text-azul-700 transition-colors'>{marca}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── PROMOCIONES DEL MES ────────────────────────────────────────────── */}
        {showcase.length > 0 && (
          <section className='max-w-[1200px] mx-auto px-5 py-16'>
            <div className='flex items-end justify-between gap-4 mb-8'>
              <div>
                <div>
                  <div className='text-[13px] uppercase tracking-[0.16em] text-muted-warm font-semibold mb-1'>{mesAnio}</div>
                  <h2 className='font-display font-extrabold text-[30px] sm:text-[36px] leading-tight'>{hayPromos ? 'Promociones del mes' : 'Modelos destacados'}</h2>
                </div>
              </div>
              <Link
                href='/catalogo'
                className='hidden sm:inline-flex items-center gap-2 font-semibold text-azul-700 hover:text-azul-900 shrink-0 transition-colors'>
                Ver todo el catálogo
                <svg
                  viewBox='0 0 24 24'
                  width='18'
                  height='18'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'>
                  <path d='M5 12h14M13 6l6 6-6 6' />
                </svg>
              </Link>
            </div>

            <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-5'>
              {showcase.map(({ ficha, units, precioDesde, precioEspecial, listaDelEspecial }) => {
                const pct = listaDelEspecial && precioEspecial ? Math.round((1 - precioEspecial / listaDelEspecial) * 100) : null
                const descuento = pct !== null && pct > 0 ? pct : null
                const esPromo = precioEspecial !== null
                const precio = precioEspecial ?? precioDesde
                const waMsg = esPromo
                  ? `Hola Edith, vi la promoción del ${ficha.marca} ${ficha.modelo} ${ficha.año}. ¿Me das más información?`
                  : `Hola Edith, me interesa el ${ficha.marca} ${ficha.modelo} ${ficha.año}. ¿Me das más información?`
                return (
                  <article
                    key={ficha.id}
                    className='group bg-white rounded-2xl border border-line overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200'>
                    <Link
                      href={`/catalogo/${ficha.id}`}
                      className='block aspect-[16/10] relative overflow-hidden'>
                      <ModelImage
                        src={covers[ficha.id] ?? null}
                        alt={`${ficha.marca} ${ficha.modelo}`}
                        marca={ficha.marca}
                        modelo={ficha.modelo}
                      />
                      {esPromo ? (
                        <span className='absolute top-3 left-3 inline-flex items-center bg-red-500 text-white text-[14px] font-extrabold px-3 py-1 rounded-full shadow-sm'>{descuento !== null ? `${descuento}% de descuento` : 'Precio especial'}</span>
                      ) : units > 0 ? (
                        <span className='absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/95 text-emerald-700 text-[13px] font-semibold px-3 py-1 rounded-full shadow-sm'>
                          <span className='w-1.5 h-1.5 rounded-full bg-emerald-500' />
                          Disponible hoy
                        </span>
                      ) : null}
                    </Link>
                    <div className='p-5'>
                      <div className='flex items-center justify-between'>
                        <span className='text-[12px] uppercase tracking-[0.14em] text-muted-warm font-semibold'>
                          {ficha.marca} · {ficha.año}
                        </span>
                        <span className='text-[12px] text-muted-warm'>
                          {ficha.versiones.length} {ficha.versiones.length === 1 ? 'versión' : 'versiones'}
                        </span>
                      </div>
                      <h3 className='font-display font-bold text-[20px] mt-1.5 text-ink'>{ficha.modelo}</h3>
                      <div className='flex items-end justify-between mt-4'>
                        <div>
                          {descuento !== null && listaDelEspecial ? (
                            <div className='text-[14px] text-muted-warm line-through'>{formatMXN(listaDelEspecial)}</div>
                          ) : (
                            <div className='text-[12px] text-muted-warm'>{precio ? 'Precio desde' : 'Precio'}</div>
                          )}
                          <div className='font-display font-extrabold text-azul-700 text-[22px] leading-none'>{precio ? formatMXN(precio) : 'A consultar'}</div>
                        </div>
                        <Link
                          href={`/catalogo/${ficha.id}`}
                          className='inline-flex items-center gap-1.5 font-semibold text-azul-700 hover:text-azul-900 text-[15px] transition-colors'>
                          Ver versiones
                          <svg
                            viewBox='0 0 24 24'
                            width='16'
                            height='16'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'>
                            <path d='M5 12h14M13 6l6 6-6 6' />
                          </svg>
                        </Link>
                      </div>
                      <a
                        href={waUrl(waMsg)}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='mt-4 w-full inline-flex items-center justify-center gap-2 bg-wa hover:bg-wa-dark text-white font-semibold h-11 rounded-full transition-colors'>
                        <WaIcon size={18} />
                        Preguntar por este
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>

            <Link
              href='/catalogo'
              className='sm:hidden mt-7 w-full inline-flex items-center justify-center gap-2 border border-ink/15 font-semibold h-12 rounded-full text-ink'>
              Ver todo el catálogo
              <svg
                viewBox='0 0 24 24'
                width='18'
                height='18'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'>
                <path d='M5 12h14M13 6l6 6-6 6' />
              </svg>
            </Link>
          </section>
        )}

        {/* ── POR QUÉ CONMIGO ────────────────────────────────────────────────── */}
        <section
          id='porque'
          className='bg-azul-900 text-white'>
          <div className='max-w-[1200px] mx-auto px-5 py-16'>
            <div className='max-w-2xl'>
              <span className='text-[13px] uppercase tracking-[0.18em] text-azul-200 font-semibold'>Por qué conmigo</span>
              <h2 className='font-display font-extrabold text-[30px] sm:text-[36px] leading-tight mt-3'>Tu asesora personal en cinco marcas</h2>
              <p className='text-azul-100/85 mt-3 text-[17px]'>Te ayudo a encontrar el auto que de verdad te conviene y te acompaño hasta que tienes las llaves.</p>
            </div>

            <div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10'>
              {[
                { icon: <WaIcon size={22} />, title: 'Respuesta en minutos', desc: 'Manda un mensaje y empezamos hoy.', bg: 'bg-wa' },
                {
                  icon: (
                    <svg
                      viewBox='0 0 24 24'
                      width='22'
                      height='22'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'>
                      <path d='M3 13h2l2-7 4 14 3-9 2 4h5' />
                    </svg>
                  ),
                  title: 'El que es para ti',
                  desc: 'No todos necesitan lo mismo. Te escucho, comparamos opciones y encontramos juntos el modelo y versión que de verdad encaja con tu vida.',
                  bg: 'bg-white/10',
                },
                {
                  icon: (
                    <svg
                      viewBox='0 0 24 24'
                      width='22'
                      height='22'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'>
                      <path d='M12 1v22M5 5h9a3 3 0 010 6H7a3 3 0 000 6h10' />
                    </svg>
                  ),
                  title: 'Financiamiento',
                  desc: 'Planes a tu medida, enganche y plazo que te acomoden. Te ayudo a armar tu mensualidad.',
                  bg: 'bg-white/10',
                },
                {
                  icon: (
                    <svg
                      viewBox='0 0 24 24'
                      width='22'
                      height='22'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'>
                      <path d='M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
                    </svg>
                  ),
                  title: 'Te acompaño',
                  desc: 'De la primera duda a la entrega y trámites. Una sola persona de principio a fin.',
                  bg: 'bg-white/10',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className='bg-white/5 border border-white/10 rounded-2xl p-6'>
                  <div className={`w-11 h-11 rounded-full ${item.bg} grid place-items-center`}>{item.icon}</div>
                  <h3 className='font-display font-bold text-[18px] mt-4'>{item.title}</h3>
                  <p className='text-azul-100/80 text-[15px] mt-1.5'>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINANCIAMIENTO ─────────────────────────────────────────────────── */}
        <section
          id='financiamiento'
          className='bg-sand/70 border-y border-line'>
          <div className='max-w-[1200px] mx-auto px-5 py-16 grid lg:grid-cols-12 gap-10 items-center'>
            <div className='lg:col-span-5'>
              <span className='text-[13px] uppercase tracking-[0.18em] text-muted-warm font-semibold'>Financiamiento</span>
              <h2 className='font-display font-extrabold text-[30px] sm:text-[36px] leading-tight mt-3'>Llévatelo a meses, sin complicarte</h2>
              <p className='text-muted-warm mt-3 text-[17px]'>Manejo planes de financiamiento de marca y bancarios. Tú me dices cuánto quieres dar de enganche y a cuántos meses; yo te armo la mensualidad.</p>
              <ul className='mt-5 space-y-2.5 text-[16px] text-ink'>
                {['Enganche desde el 20%', 'Plazos de 12 a 60 meses', 'Aceptamos tu auto a cuenta', 'Te ayudo con la pre-aprobación'].map((item) => (
                  <li
                    key={item}
                    className='flex items-center gap-3'>
                    <span className='w-5 h-5 rounded-full bg-azul-700 text-white grid place-items-center text-[12px] shrink-0'>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href={waUrl('Hola Edith, quiero información de financiamiento. ¿Me ayudas a calcular mi mensualidad?')}
                target='_blank'
                rel='noopener noreferrer'
                className='mt-7 inline-flex items-center gap-2.5 bg-wa hover:bg-wa-dark text-white font-semibold text-[16px] px-6 py-3.5 rounded-full transition-colors shadow-lg'>
                <WaIcon size={20} />
                Calcular mi plan por WhatsApp
              </a>
            </div>

            <div className='lg:col-span-7'>
              <div className='grid sm:grid-cols-3 gap-4'>
                {[
                  { model: 'Fiat Pulse · desde', monthly: '$7,490', note: 'enganche 20% · 60 meses*' },
                  { model: 'Peugeot 2008 · desde', monthly: '$9,540', note: 'enganche 20% · 60 meses*' },
                  { model: 'Jeep Compass · desde', monthly: '$12,290', note: 'enganche 20% · 60 meses*' },
                ].map((f) => (
                  <div
                    key={f.model}
                    className='bg-white border border-line rounded-2xl p-5'>
                    <div className='text-[13px] text-muted-warm'>{f.model}</div>
                    <div className='font-display font-extrabold text-[26px] text-azul-800 mt-1'>
                      {f.monthly}
                      <span className='text-[14px] text-muted-warm font-sans font-medium'>/mes</span>
                    </div>
                    <div className='text-[13px] text-muted-warm mt-1'>{f.note}</div>
                  </div>
                ))}
              </div>
              <p className='text-[12px] text-muted-warm mt-4 leading-relaxed'>*Cifras ilustrativas calculadas con tasa anual aproximada. La mensualidad final depende de tu perfil y el plan elegido.</p>
            </div>
          </div>
        </section>

        {/* ── SOBRE MÍ ───────────────────────────────────────────────────────── */}
        <section
          id='sobre-mi'
          className='max-w-[1200px] mx-auto px-5 py-16'>
          <div className='grid lg:grid-cols-12 gap-10 items-center'>
            <div className='lg:col-span-5'>
              <div className='relative rounded-3xl aspect-[4/5] overflow-hidden bg-gradient-to-br from-azul-700 to-azul-900 text-white p-8 sm:p-10 flex flex-col justify-between'>
                <div className='absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl' />
                <div className='relative flex items-center gap-4'>
                  <span className='grid place-items-center w-16 h-16 rounded-full bg-white text-azul-900 font-display font-extrabold text-[22px]'>ES</span>
                  <div className='leading-tight'>
                    <div className='font-display font-extrabold text-[20px]'>Edith Soria</div>
                    <div className='text-azul-200 text-[14px]'>Asesora de autos nuevos</div>
                  </div>
                </div>
                <blockquote className='relative font-display font-bold text-[24px] sm:text-[28px] leading-snug'>
                  “Te escucho, comparamos opciones y te acompaño hasta que tienes las llaves.”
                </blockquote>
                <div className='relative grid grid-cols-3 gap-4 border-t border-white/15 pt-6'>
                  {[
                    ['5', 'marcas'],
                    ['1', 'sola persona'],
                    ['L–S', '9:00–19:00'],
                  ].map(([n, l]) => (
                    <div key={l}>
                      <div className='font-display font-extrabold text-[24px] leading-none'>{n}</div>
                      <div className='text-azul-200 text-[13px] mt-1.5'>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className='lg:col-span-7'>
              <span className='text-[13px] uppercase tracking-[0.18em] text-muted-warm font-semibold'>Sobre mí</span>
              <h2 className='font-display font-extrabold text-[30px] sm:text-[38px] leading-tight mt-3'>Hola, soy Edith Soria 👋</h2>
              <p className='text-[18px] text-ink/85 mt-4 max-w-2xl'>Llevo años ayudando a familias y empresas a encontrar su auto ideal. Te escucho, te muestro las opciones disponibles y te acompaño hasta que tienes las llaves. Simple y directo.</p>
              <p className='text-[18px] text-ink/85 mt-4 max-w-2xl'>Atiendo a particulares y a empresas con flotillas. Manejo Jeep, RAM, Fiat, Peugeot y Dodge, así que comparamos modelos entre marcas y te llevas el que de verdad es para ti.</p>
              <div className='mt-6 signature text-azul-800 text-[42px] leading-none'>Edith Soria</div>
              <div className='mt-7 flex flex-wrap items-center gap-3'>
                <a
                  href={waUrl('Hola Edith, me gustaría que me asesores para encontrar mi próximo auto.')}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-2.5 bg-wa hover:bg-wa-dark text-white font-semibold text-[16px] px-6 py-3.5 rounded-full transition-colors shadow-lg'>
                  <WaIcon size={20} />
                  Hablemos por WhatsApp
                </a>
                <span className='text-[15px] text-muted-warm'>
                  o llámame al{' '}
                  <a
                    href='tel:+525581631195'
                    className='font-semibold text-azul-700 hover:text-azul-900 transition-colors'>
                    55 8163 1195
                  </a>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA FINAL ──────────────────────────────────────────────────────── */}
        <section className='bg-wa-deep text-white'>
          <div className='max-w-[1200px] mx-auto px-5 py-16 text-center'>
            <h2 className='font-display font-extrabold text-[32px] sm:text-[44px] leading-tight max-w-3xl mx-auto'>¿Listo para estrenar? Escríbeme y empezamos hoy mismo.</h2>
            <p className='text-white/85 text-[18px] mt-4 max-w-xl mx-auto'>Cuéntame qué buscas y tu presupuesto. En minutos te mando opciones con precio y disponibilidad.</p>
            <a
              href={waUrl('Hola Edith, estoy listo para estrenar auto. ¿Me ayudas a encontrar el mío?')}
              target='_blank'
              rel='noopener noreferrer'
              className='mt-8 inline-flex items-center gap-2.5 bg-white text-wa-deep hover:bg-paper font-bold text-[18px] px-8 h-16 rounded-full transition-colors shadow-2xl'>
              <WaIcon size={26} />
              Escríbeme a WhatsApp · 55 8163 1195
            </a>
          </div>
        </section>
      </main>

      <PublicFooter />
      <FloatingWhatsApp />
    </div>
  )
}
