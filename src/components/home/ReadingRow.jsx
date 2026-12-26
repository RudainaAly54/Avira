import { useI18n } from "../../i18n/LanguageContext";
export const isOut = ({value, safe, status}) => {
    if (value === null) return false
    return status ? status !== "normal" : value < safe[0] || value > safe[1]
}

const ReadingRow = ({reading}) => {
const {t} = useI18n()
const {key, value, status, last, scale:[min, max], safe: [low, high]} = reading
const out = isOut(reading)
const missing = value === null
const pos = n => `${Math.min(Math.max((n-min)/(max-min), 0), 1) * 100}%`

const getNote = () => {
    if (missing) return t("home.unavailable")
    if (out && status) {
        const isLow = status === "cold" || (status !== "hot" && value < low)
        return t(isLow ? "home.low" : "home.high")
    }
    if (out) return t(value > high ? "home.above" : "home.below", {low, high})
        return low > min ? t("home.safeRange", {low, high}) : t("home.max", {high: high.toLocaleString("en-US")})
}

return (
   <li className={`grid grid-cols-2 items-center gap-3 border-b border-line px-3 py-6 md:grid-cols-4 ${out ? "bg-alert-soft" : ""}`}>
      <span className="font-semibold">{t(`home.${key}`)}</span>
      <span>
        <b className={`text-4xl ${out ? "text-alert" : ""}`}>{missing ? "—" : value.toLocaleString("en-US")}</b>{" "}
        <small>{missing ? t("home.last", { value: last }) : t(`home.unit.${key}`)}</small>
      </span>
      <div dir="ltr" aria-hidden="true"
        className={`relative h-3 rounded-full ${missing ? "border border-dashed border-muted" : "bg-track"}`}>
        {!missing && (
          <>
            <span className="absolute inset-y-0 rounded-full bg-safe"
  style={{ left: pos(low), width: `calc(${pos(high)} - ${pos(low)})` }} />
           <span className={`absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-xl ${out ? "bg-alert" : "bg-marker"}`}
  style={{ left: pos(value) }} />
          </>
        )}
      </div>
      <span className={`text-sm ${out ? "font-bold text-alert" : missing ? "font-bold" : "text-muted"}`}>{getNote()}</span>
    </li>
)
}
export default ReadingRow