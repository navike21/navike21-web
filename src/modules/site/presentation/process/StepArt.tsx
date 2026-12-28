/*
 * Dibujos de línea de los cuatro pasos. They are drawn on a white card with
 * the deep brand gradient. Without motion they show complete; with motion the
 * scroll traces every [data-draw] line, fades in every [data-fade] part and
 * plays the small extras ([data-cursor], [data-box], [data-bar], [data-dot]).
 */

/** Gradient shared by every line and fill of the drawings. */
const STEP_ART_GRADIENT = 'process-step-gradient'

const PAINT = `url(#${STEP_ART_GRADIENT})`

const LINE = {
  fill: 'none',
  stroke: PAINT,
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  pathLength: 100,
  'data-draw': '',
} as const

const SOFT = {
  fill: 'none',
  stroke: 'rgb(30 35 39 / 0.18)',
  strokeWidth: 2,
  strokeLinecap: 'round',
  'data-fade': '',
} as const

const LABEL = 'fill-gray-600 font-mono text-[13px] font-medium'

const Label = ({
  x,
  y,
  children,
  anchor,
}: {
  readonly x: number
  readonly y: number
  readonly children: string
  readonly anchor?: 'middle'
}) => (
  <text
    x={x}
    y={y}
    className={LABEL}
    data-fade=""
    {...(anchor ? { textAnchor: anchor } : {})}
  >
    {children}
  </text>
)

/** Escuchamos: a speech bubble with a voice, then a plan on paper. */
const Listen = () => (
  <>
    <path
      {...LINE}
      d="M80 40 H210 A20 20 0 0 1 230 60 V110 A20 20 0 0 1 210 130 H110 L80 154 V130 A20 20 0 0 1 60 110 V60 A20 20 0 0 1 80 40 Z"
    />
    <path {...LINE} d="M105 77 V93" />
    <path {...LINE} d="M125 66 V104" />
    <path {...LINE} d="M145 56 V114" />
    <path {...LINE} d="M165 68 V102" />
    <path {...LINE} d="M185 78 V92" />
    <path
      {...SOFT}
      d="M190 134 C 190 190, 205 214, 236 214"
      strokeDasharray="4 6"
    />
    <rect {...LINE} x={240} y={150} width={120} height={128} rx={14} />
    <path {...LINE} d="M262 180 H338" />
    <path {...LINE} d="M262 202 H322" />
    <path {...LINE} d="M262 224 H330" />
    <path {...LINE} d="M264 250 L276 262 L302 236" />
    <Label x={60} y={186}>
      tu negocio
    </Label>
    <Label x={300} y={306} anchor="middle">
      plan por escrito
    </Label>
  </>
)

/** Diseñamos: a screen; the cursor clicks a block and a gradient check appears. */
const Design = () => (
  <>
    <rect {...LINE} x={50} y={40} width={300} height={230} rx={16} />
    <path {...LINE} d="M50 74 H350" />
    <circle {...LINE} cx={72} cy={57} r={4} />
    <circle {...LINE} cx={88} cy={57} r={4} />
    <circle {...LINE} cx={104} cy={57} r={4} />
    <path {...LINE} d="M76 100 H220" />
    <path {...LINE} d="M76 122 H170" />
    <rect {...LINE} x={76} y={144} width={124} height={100} rx={10} />
    <path {...LINE} d="M86 232 L120 196 L142 216 L158 202 L190 232" />
    <circle {...LINE} cx={172} cy={170} r={9} />
    <rect {...LINE} x={216} y={144} width={110} height={44} rx={10} />
    <rect {...LINE} x={216} y={200} width={110} height={44} rx={10} />
    <rect
      data-box=""
      x={257}
      y={208}
      width={28}
      height={28}
      rx={7}
      fill={PAINT}
    />
    <path
      data-check=""
      d="M264 222.5 L269 227.5 L278.5 217"
      fill="none"
      stroke="#fff"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={100}
    />
    <path
      data-cursor=""
      d="M0 0 L0 30 L8 23 L14 36 L20 33 L14 21 L25 21 Z"
      fill={PAINT}
      opacity={0}
    />
  </>
)

/** Construimos: code, and the weeks filling up. */
const Build = () => (
  <>
    <path {...LINE} d="M70 110 L32 160 L70 210" />
    <path {...LINE} d="M122 96 L96 224" />
    <path {...LINE} d="M146 110 L184 160 L146 210" />
    <Label x={220} y={84}>
      semana 1
    </Label>
    <Label x={220} y={134}>
      semana 2
    </Label>
    <Label x={220} y={184}>
      semana 3
    </Label>
    {[92, 142, 192].map((y) => (
      <rect key={y} {...SOFT} x={220} y={y} width={140} height={12} rx={6} />
    ))}
    {[
      [92, 140],
      [142, 104],
      [192, 62],
    ].map(([y, width]) => (
      <rect
        key={y}
        data-bar=""
        x={220}
        y={y}
        width={width}
        height={12}
        rx={6}
        fill={PAINT}
      />
    ))}
    <path {...SOFT} d="M220 230 H360" />
    <Label x={220} y={256}>
      avances que pruebas
    </Label>
    <Label x={220} y={276}>
      en tu enlace de prueba
    </Label>
  </>
)

/** Te acompañamos: growth after the launch, with support all along. */
const Support = () => (
  <>
    <path {...SOFT} d="M50 270 H362" />
    <path {...SOFT} d="M50 270 V50" />
    <path {...SOFT} d="M136 270 V60" strokeDasharray="4 6" />
    <Label x={144} y={70}>
      publicamos
    </Label>
    <path
      {...LINE}
      data-curve=""
      d="M56 252 C 90 248, 112 236, 136 220 S 194 188, 234 158 S 304 102, 356 64"
    />
    <circle data-dot="" cx={356} cy={64} r={7} fill={PAINT} />
    <path {...LINE} d="M136 290 V302 M136 296 H356 M356 290 V302" />
    <Label x={246} y={320} anchor="middle">
      soporte y mejoras
    </Label>
  </>
)

const ART = [Listen, Design, Build, Support] as const

/** The line drawing of a step, by its place (0 to 3). */
export const StepArt = ({ index }: { readonly index: number }) => {
  const Art = ART[index % ART.length] ?? Listen
  return (
    <div
      data-step-art=""
      className="aspect-[400/320] w-full max-w-130 rounded-card border border-charcoal-900/8 bg-white p-4.5"
    >
      <svg
        viewBox="0 0 400 320"
        aria-hidden="true"
        className="size-full overflow-visible"
      >
        <Art />
      </svg>
    </div>
  )
}

/** The gradient the drawings paint with; render it once on the page. */
export const StepArtGradient = () => (
  <svg width="0" height="0" aria-hidden="true" className="absolute">
    <defs>
      <linearGradient
        id={STEP_ART_GRADIENT}
        x1="0"
        y1="0"
        x2="400"
        y2="320"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="var(--color-cyan-700)" />
        <stop offset="1" stopColor="var(--color-indigo-700)" />
      </linearGradient>
    </defs>
  </svg>
)
