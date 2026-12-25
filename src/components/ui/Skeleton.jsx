import { useI18n } from "../../i18n/LanguageContext"

const Bone = ({ className = "" }) =>
  <div className={`animate-pulse rounded-lg bg-line motion-reduce:animate-none ${className}`} />

const Box = ({ children }) =>
  <div className="space-y-3 rounded-xl border border-line bg-surface p-5">{children}</div>

const times = (count, render) => Array.from({ length: count }, (_, i) => render(i))

// full class names, so Tailwind can find them
const COLS = {
  1: "grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  5: "grid-cols-2 md:grid-cols-5",
}

const Grid = ({ cols, children }) => <div className={`grid gap-4 ${COLS[cols]}`}>{children}</div>

const BLOCKS = {
  title: () => <Bone className="h-9 w-56" />,

  stats: ({ count = 2, cols = 2 }) => (
    <Grid cols={cols}>
      {times(count, i => (
        <Box key={i}>
          <Bone className="h-4 w-24" />
          <Bone className="h-8 w-12" />
        </Box>
      ))}
    </Grid>
  ),

  cards: ({ count = 2, cols = 2 }) => (
    <Grid cols={cols}>
      {times(count, i => (
        <Box key={i}>
          <Bone className="h-6 w-40" />
          <Bone className="h-4 w-28" />
          <Bone className="h-10 w-full" />
        </Box>
      ))}
    </Grid>
  ),

  form: ({ fields = 2 }) => (
    <Box>
      {times(fields, i => (
        <div key={i} className="space-y-2">
          <Bone className="h-4 w-24" />
          <Bone className="h-12 w-full" />
        </div>
      ))}
      <Bone className="h-10 w-28" />
    </Box>
  ),

  list: ({ rows = 4 }) => (
    <Box>{times(rows, i => <Bone key={i} className="h-12 w-full" />)}</Box>
  ),

  chart: () => <Box><Bone className="h-64 w-full" /></Box>,
}

const DEFAULT = [{ type: "title" }, { type: "cards" }]

const PageSkeleton = ({ layout = DEFAULT }) => {
  const { t } = useI18n()

  return (
    <div role="status" aria-label={t("common.loading")} className="space-y-6 py-4">
      {layout.map(({ type, ...props }, i) => {
        const Block = BLOCKS[type]
        return Block ? <Block key={i} {...props} /> : null
      })}
    </div>
  )
}

export default PageSkeleton