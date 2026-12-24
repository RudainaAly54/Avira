
import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { useI18n } from "../../i18n/LanguageContext"

const VARIANTS = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  outline: "border border-line bg-surface hover:bg-bg",
  danger: "border border-line bg-surface text-danger hover:bg-danger-soft",
}
export const btn = (variant = "primary") =>
  `inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${VARIANTS[variant]}`

export const Btn = ({ variant, className = "", ...props }) =>
  <button type="button" {...props} className={`${btn(variant)} ${className}`} />

export const Card = ({ className = "", ...props }) =>
  <div {...props} className={`rounded-xl border border-line bg-surface p-5 ${className}`} />

export const BackLink = () => {
  const { t } = useI18n()
  return (
    <Link to="/admin" className="inline-flex items-center gap-1 text-sm text-primary underline">
      <ArrowLeft size={16} className="rtl:rotate-180" />{t("adm.farms")}
    </Link>
  )
}

export const Secret = ({ value }) => {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard.writeText(value).then(() => setCopied(true))
  return (
    <div className="flex flex-wrap items-center gap-2">
      <code dir="ltr" className="select-all break-all rounded-lg bg-bg px-3 py-2 text-sm">{value}</code>
      <Btn variant="outline" onClick={copy}>{t(copied ? "common.copied" : "adm.copy")}</Btn>
    </div>
  )
}

export const InlineText = ({ value, label, onSave, required = true }) => (
  <input
    key={value}
    defaultValue={value}
    aria-label={label}
    placeholder={label}
    onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()}
    onBlur={e => {
      const next = e.target.value.trim()
      if (required && !next) e.target.value = value
      else if (next !== value) onSave(next)
    }}
    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 font-semibold hover:border-line focus:border-primary"
  />
)