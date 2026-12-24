import { useState } from "react"
import { authApi, parseError } from "../api/clinet"
import { useI18n } from "../i18n/LanguageContext"
import Alert from "../components/ui/Alert"
import Field from "../components/ui/Field"
import Button from "../components/ui/Button"

const Admin = () => {
const {t, locale} = useI18n()
const [farmId, setFarmId] = useState("")
const [result, setResult] = useState(null)
const [error, setError] = useState("")
const [loading, setLoading] = useState(false)
const [copied, setCopied] = useState(false)

const submit = async e => {
    e.preventDefault()
    setError("")
    setResult(null) 
    setCopied(false)
    setLoading(true)
try{
    setResult(await authApi.createActivationCode(Number(farmId)))
} catch (err){
    const {status, key} = parseError(err)
    setError(status === 404 ? t("admin.err.notFound") : status === 403 ? t("admin.err.forbidden") : t(key))
} finally{setLoading(false)}
}

const copy = async () => {
    await navigator.clipboard.writeText(result.code)
    setCopied(true)
}

return (
    <section className="mx-auto max-w-md space-y-5 py-6">
        <header>
            <h1 className="text-2xl font-bold">{t("admin.title")}</h1>
            <p className="mt-1 text-sm text-muted">{t("admin.subtitle")}</p>
        </header>
        <form onSubmit={submit} className="space-y-4 rounded-xl  border border-line bg-surface p-5">
            <h2 className="font-semibold">{t("admin.newCode")}</h2>
            {error && <Alert>{error}</Alert>}
            <Field
            label = {t("admin.farmId")}
            type="number"
            min="1"
            required
            value = {farmId}
            onChange = {e => setFarmId(e.target.value)}
            />
            <Button loading={loading} type="submit">{t("admin.create")}</Button>
        </form>

        {result && (
            <div className="space-y-3 rounded-xl border border-line bg-surface p-5">
                <Alert kind="warn">{t("admin.copyNow")}</Alert>
            <p dir="ltr" className="select-all rounded-lg bg-bg p-3 text-center font-mono text-lg tracking-wider">{result.code}</p>
            <p dir="ltr" className="text-xs text-muted">{t("admin.expires", {date: new Date(result.expiresAtUtc).toLocaleString(locale)})}</p>
            <button 
            onClick={copy}
            className="w-full rounded-lg border border-line py-2 text-sm font-semibold hover:bg-bg"
            >
                {copied ? t("common.copied") : t("common.copy")}
            </button>
            </div>
        )}
    </section>
)
}
export default Admin