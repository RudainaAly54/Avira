import { Link } from "react-router-dom"
import { RotateCw } from "lucide-react"
import { parseError } from "../../api/clinet"
import { useI18n } from "../../i18n/LanguageContext"

// dashed rings with a break in them: "no signal"
const BrokenRings = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className="hidden size-48 shrink-0 opacity-60 md:block" fill="none" stroke="currentColor">
    {[48, 34, 20].map(r => <circle key={r} cx="50" cy="50" r={r} strokeDasharray="3 3" />)}
    <path d="M42 42 58 58M58 42 42 58" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

const ErrorState = ({ error, onRetry }) => {
  const { t } = useI18n()
  const { status, key, message } = parseError(error)
  // the generic "unknown" text tells the farmer nothing, so leave it out
  const reason = message ?? (key === "errors.unknown" ? null : t(key))

  return (
    <div className="py-4">
      <section role="alert" className="flex items-center justify-between gap-8 rounded-lg bg-[#484c3c] p-8 text-[#faf9f5] md:p-14">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-3xl font-bold md:text-5xl">{t("error.title")}</h1>
          <p className="leading-8">{t("error.text")}</p>
          {reason && <p className="text-sm opacity-80">{reason}</p>}
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-md bg-[#faf9f5] px-6 py-3 font-bold text-[#1f2d24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <RotateCw size={18} aria-hidden="true" />{t("adm.retry")}
            </button>
            <Link to="/barns" className="rounded-md border border-white/40 px-6 py-3 font-semibold hover:bg-white/10">
              {t("home.showDevices")}
            </Link>
          </div>
          {status && <p className="text-xs opacity-60">{t("error.code")}: <bdi dir="ltr">{status}</bdi></p>}
        </div>
        <BrokenRings />
      </section>
    </div>
  )
}

export default ErrorState