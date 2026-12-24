import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {useAuth} from "../auth/AuthContext"
import {useI18n} from "../i18n/LanguageContext"
import { parseError } from "../api/clinet";
import Alert from "../components/ui/Alert"
import Field from "../components/ui/Field"
import Button from "../components/ui/Button"
import AuthShell from "../components/ui/AuthShell"

const Login = () => {
const {login} =  useAuth()
const {t} = useI18n()
const justRegistered = useLocation().state?.registered
const [form, setForm] = useState({email: "", password: ""})
const [show, setShow] = useState(false)
const [error, setError] = useState("")
const [loading, setLoading] = useState(false)
const set = k => e => setForm({...form, [k]: e.target.value})

const submit = async e => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
        await login(form.email.trim(), form.password)
    } catch (err) {
        const {status, key} = parseError(err)
        setError(status === 401 ? t("login.err.invalid"): t(key))
        setLoading(false)
    }
}

return (
    <AuthShell
    title = {t("login.title")}
    subtitle = {t("login.subtitle")}
    footer = {<>{t("login.noAccount")}{" "}<Link to="/register"
    className="font-bold text-primary underline"
    >
        {t("login.createFarm")}
        </Link></>}
    >
        <form onSubmit={submit} className="space-y-4">
            {justRegistered && <Alert kind="ok">{t("login.registered")}</Alert>}
            {error && <Alert>{error}</Alert>}
            < Field
            label = {t("login.email")}
            type = "email"
            required
            autoComplete = "email"
            placeholder = "name@example.com"
            value={form.email}
            onChange={set("email")}
            />
            <div className="relative">
            <div className="[&_input]:pe-20">
         <Field 
         label = {t("login.password")}
         type = {show ? "text" : "password"}
         required
         autoComplete="current-password"
         value={form.password} 
         onChange={set("password")}
         />
            </div>
         <button
          type="button"
          onClick={() => setShow(!show)}
          aria-pressed={show}
          className="absolute bottom-0 end-0 h-14 px-4 text-sm font-bold text-primary">
            {show ? t("common.hide") : t("common.show")}
          </button>
            </div>
            <Button loading={loading} type="submit">{t("login.submit")}</Button>
        </form>
    </AuthShell>
)
}
export default Login