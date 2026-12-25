import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { adminApi } from "../../api/admin"
import { errorText } from "../../api/clinet"
import { useI18n } from "../../i18n/LanguageContext"
import { generatePassword, PASSWORD_PATTERN } from "../../lib/password"
import Alert from "../../components/ui/Alert"
import Field from "../../components/ui/Field"
import { BackLink, Btn, Card, Secret, btn } from "../../components/admin/ui"

// Remembers finished steps, so a retry continues where it failed
function useCreateFarm() {
  const progress = useRef({
    farmId: null, account: null, houses: 0,
    code: `FARM-${Date.now().toString(36).toUpperCase()}`,
  })
  const [state, setState] = useState({ saving: false, error: null, account: null, done: null })

  const create = async form => {
    const p = progress.current
    setState(s => ({ ...s, saving: true, error: null }))
    try {
      const farm = { farmCode: p.code, name: form.name.trim(), location: form.location.trim() }
      if (p.farmId) await adminApi.updateFarm(p.farmId, farm)
      else p.farmId = (await adminApi.createFarm(farm)).farmId

      if (!p.account) {
        const email = form.email.trim()
        await adminApi.createFarmer({
          fullName: form.fullName.trim(), email, password: form.password, farmIds: [p.farmId],
        })
        p.account = { email, password: form.password }
      }

      while (p.houses < Number(form.houses)) {
        await adminApi.addHouse(p.farmId, { name: `House ${p.houses + 1}` })
        p.houses += 1
      }
      setState({ saving: false, error: null, account: p.account, done: p.farmId })
    } catch (error) {
      setState({ saving: false, error, account: p.account, done: null })
    }
  }

  return { ...state, create }
}

 const AddFarm = () => {
  const { t } = useI18n()
  const { saving, error, account, done, create } = useCreateFarm()
  const [form, setForm] = useState(() => ({
    name: "", location: "", houses: 1, fullName: "", email: "", password: generatePassword(),
  }))

  const field = (key, label, props) => (
    <Field label={t(label)} required value={form[key]}
      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} {...props} />
  )

  const submit = e => {
    e.preventDefault()
    create(form)
  }

  if (done) return (
    <Card className="mx-auto max-w-lg space-y-3">
      <h1 className="text-xl font-bold">{t("adm.created")}</h1>
      <Alert kind="warn">{t("adm.copyNow")}</Alert>
      <Secret value={`${account.email} / ${account.password}`} />
      <Link to={`/admin/farms/${done}`} className={btn()}>{t("adm.setupDevices")}</Link>
    </Card>
  )

  return (
    <div className="space-y-4 py-4">
      <BackLink />
      <h1 className="text-3xl font-bold">{t("adm.addFarm")}</h1>
      <Card>
        <form onSubmit={submit} className="space-y-6">
          {error && <Alert>{errorText(error, t)}</Alert>}

          <fieldset disabled={saving} className="grid gap-4 md:grid-cols-3">
            <legend className="mb-2 font-bold">{t("adm.farmSection")}</legend>
            {field("name", "adm.farmName", { maxLength: 150 })}
            {field("location", "adm.location", { maxLength: 250 })}
            {field("houses", "adm.houses", { type: "number", min: 1, max: 20 })}
          </fieldset>

          <fieldset disabled={saving || !!account} className="grid gap-4 md:grid-cols-3">
            <legend className="mb-2 font-bold">{t("adm.accountSection")}</legend>
            {field("fullName", "adm.fullName", { maxLength: 150, autoComplete: "off" })}
            {field("email", "login.email", { type: "email", autoComplete: "off" })}
            {field("password", "login.password", {
              pattern: PASSWORD_PATTERN, title: t("adm.passwordRule"),
              hint: t("adm.passwordRule"), autoComplete: "new-password",
            })}
          </fieldset>

          <Btn type="submit" disabled={saving}>{t(saving ? "common.working" : "adm.create")}</Btn>
        </form>
      </Card>
    </div>
  )
}

export default AddFarm