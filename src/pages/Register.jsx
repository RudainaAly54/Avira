import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../auth/AuthContext"
import { useI18n } from "../i18n/LanguageContext"
import { parseError } from "../api/clinet"
import Alert from "../components/ui/Alert"
import Field from "../components/ui/Field"
import Button from "../components/ui/Button"
import AuthShell from "../components/ui/AuthShell"

const RULES = [
    ["register.rule.length", p => p.length >= 6], 
    ["register.rule.upper", p => /[A-Z]/.test(p)], 
    ["register.rule.lower", p => /[a-z]/.test(p)], 
    ["register.rule.digit", p => /[0-9]/.test(p)],
    ["register.rule.symbol", p => /[^A-Za-z0-9]/.test(p)]
]

const Register = () => {
    const {register} = useAuth()
    const {t, lang} = useI18n()
    const nav = useNavigate()
    const [f, setF] = useState({activationCode: '',  fullName: "", email: "", password: "", confirm: ""})
    const [errors, setErrors] = useState({})
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const set = k => e => setF({...f, [k] : k === "activationCode" ? e.target.value.toUpperCase() : e.target.value })

    const submit = async e => {
        e.preventDefault()
        setError("")
        setErrors({})
        if(!RULES.every(([, ok]) => ok(f.password))) return setErrors({password:t("register.err.weak")})
        if(f.password !==f.confirm) return setErrors({confirm:t("register.err.mismatch")})
        setLoading(true)

        try{
            await register({fullName: f.fullName.trim(), email: f.email.trim(), password: f.password, activationCode: f.activationCode.trim()})
            nav("/login", {replace: true, state: {registered: true}})
        }catch (err){
            const {status, fields, key} = parseError(err)
            if (status === 409) setErrors({email: t("register.err.emailTaken")})
            else if (status === 400 && Object.keys(fields).length) setErrors(fields)
        else if (status === 400) setErrors({activationCode: t("register.err.badCode")})
    else setError(t(key))
        }finally {setLoading(false)}
        }

        return(
            <AuthShell
            title = {t("register.title")}
            subtitle = {t("register.subtitle")}
            footer = {<>{t("register.hasAccount")}{" "}
            <Link to="/login" className="font-bold text-primary underline">
            {t("register.signIn")}
            </Link></>}
            >
                <form onSubmit={submit} className="space-y-4">
                    {error && <Alert>{error}</Alert>}
                    <Field
                    label = {t("register.code")}
                    required
                    dir = "ltr"
                    placeholder = "ABCD-EFGH-JKMN-PQRS"
                    hint = {t("register.codeHint")}
                    value={f.activationCode}
                    onChange={set("activationCode")}
                    error={errors.activationCode}
                    />

                      <Field
                    label = {t("register.fullName")}
                    required
                    value={f.fullName}
                    onChange={set("fullName")}
                    error={errors.fullName}
                    />

                    <Field
                    label = {t("register.email")}
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={f.email}
                    onChange={set("email")}
                    error={errors.email}
                    />

                    <Field
                    label = {t("register.password")}
                    type="password"
                    required
                    value={f.password}
                    onChange={set("password")}
                    error={errors.password}
                    hint={lang === "en" ? t("register.passwordHint") : undefined}
                    autoComplete = "new-password"
                    />

                    {lang === "ar" && (
                        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                            {RULES.map(([key, ok]) => (
                                <li key = {key}
                                className={ok(f.password) ? "text-ok" : "text-muted"}
                                >{ok(f.password) ? "●" : "○"} {t(key)}</li>
                            ))}
                        </ul>
                    )}

                     <Field
                    label = {t("register.confirm")}
                    type="password"
                    required
                    value={f.confirm}
                    onChange={set("confirm")}
                    error={errors.confirm}
                    autoComplete = "new-password"
                    />
                    <Button loading={loading} type="submit">{t("register.submit")}</Button>
                </form>
            </AuthShell>
        )
}
export default Register