import { useParams } from "react-router-dom"
import { errorText } from "../../api/clinet"
import { useFarm } from "../../hooks/useFarm"
import { useI18n } from "../../i18n/LanguageContext"
import Alert from "../../components/ui/Alert"
import Field from "../../components/ui/Field"
import HouseCard from "../../components/admin/HouseCard"
import { BackLink, Btn, Card, Secret } from "../../components/admin/ui"

function Farm({ farmId }) {
  const { t } = useI18n()
  const { state, actions } = useFarm(farmId)
  const { status, farm, farmer, houses, devices, sensors, busy, error, secret } = state

  if (status === "loading") return <p className="py-10 text-center text-muted">{t("common.loading")}</p>
  if (status === "failed") return <div className="space-y-3"><BackLink /><Alert>{errorText(error, t)}</Alert></div>

  const save = e => {
    e.preventDefault()
    actions.saveFarm(Object.fromEntries(new FormData(e.currentTarget)))
  }

  return (
    <div className="space-y-4 py-4">
      <BackLink />
      <h1 className="text-3xl font-bold">{farm.name}</h1>

      <Card>
        <form onSubmit={save} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
          <Field label={t("adm.farmName")} name="name" required maxLength={150} defaultValue={farm.name} />
          <Field label={t("adm.location")} name="location" maxLength={250} defaultValue={farm.location ?? ""} />
          <Btn type="submit" disabled={busy}>{t("adm.save")}</Btn>
        </form>
        <p className="mt-3 text-sm text-muted">{farmer ? `${farmer.fullName}, ${farmer.email}` : t("adm.noAdmin")}</p>
      </Card>

      {/* stays visible while scrolling */}
      <div className="sticky top-24 z-10 space-y-2">
        {error && <Alert>{errorText(error, t)}</Alert>}
        {secret && (
          <Card className="space-y-2 shadow-lg">
            <Alert kind="warn">{t("adm.keyOnce", { code: secret.code })}</Alert>
            <Secret key={secret.apiKey} value={secret.apiKey} />
            <Btn variant="outline" onClick={actions.dismissSecret}>{t("adm.keySaved")}</Btn>
          </Card>
        )}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t("adm.houses")} ({houses.length})</h2>
        <Btn disabled={busy} onClick={() => actions.addHouse(`House ${houses.length + 1}`)}>{t("adm.addHouse")}</Btn>
      </div>

      {houses.map(house => (
        <HouseCard key={house.houseId} house={house} busy={busy} actions={actions} sensors={sensors}
          devices={devices.filter(d => d.houseId === house.houseId)} />
      ))}
    </div>
  )
}

export default function FarmDetails() {
  const { farmId } = useParams()
  return <Farm key={farmId} farmId={Number(farmId)} />
}