import { api, errorText } from "../api/clinet"
import { useAsync } from "../hooks/useAsync"
import { useI18n } from "../i18n/LanguageContext"
import Alert from "../components/ui/Alert"
import PageSkeleton from "../components/ui/Skeleton"
import { Btn, Card } from "../components/admin/ui"

const get = url => api.get(`/my${url}`).then(r => r.data)
const isActive = x => x.isActive !== false

async function loadBarns() {
  const farms = await get("/farms")
  return Promise.all(farms.filter(isActive).map(async farm => {
    const devices = (await get(`/farms/${farm.farmId}/devices`)).filter(isActive)
    const withSensors = await Promise.all(devices.map(async d => ({
      ...d,
      sensors: d.deviceType === "ESP32"
        ? (await get(`/devices/${d.deviceId}/sensors`)).filter(isActive)
        : [],
    })))
    const houseIds = [...new Set(withSensors.map(d => d.houseId))].sort((a, b) => a - b)
    return {
      ...farm,
      houses: houseIds.map(id => ({ id, devices: withSensors.filter(d => d.houseId === id) })),
    }
  }))
}

const SKELETON = [{ type: "title" }, { type: "cards", count: 4 }]

export default function Barns() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useAsync(loadBarns)

  if (loading) return <PageSkeleton layout={SKELETON} />
  if (error) return (
    <div className="space-y-3">
      <Alert>{errorText(error, t)}</Alert>
      <Btn onClick={reload}>{t("adm.retry")}</Btn>
    </div>
  )

  return (
    <div className="space-y-6 py-4">
      <h1 className="text-3xl font-bold">{t("nav.barns")}</h1>
      {!data.length && <Card className="text-muted">{t("barns.noFarms")}</Card>}

      {data.map(farm => (
        <section key={farm.farmId} className="space-y-3">
          <h2 className="text-xl font-bold">{farm.name}</h2>
          {!farm.houses.length && <Card className="text-muted">{t("barns.noDevices")}</Card>}
          <div className="grid gap-4 md:grid-cols-2">
            {farm.houses.map((house, i) => (
              <Card key={house.id} className="space-y-3">
                <h3 className="font-bold">{t("barns.house", { n: i + 1 })}</h3>
                {house.devices.map(d => (
                  <div key={d.deviceId} className="rounded-lg border border-line p-3 text-sm">
                    <p className="font-semibold">{d.deviceName}</p>
                    {d.sensors.map(s => (
                      <p key={s.sensorId} className="text-muted">{t(`type.${s.sensorType}`)}</p>
                    ))}
                  </div>
                ))}
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}