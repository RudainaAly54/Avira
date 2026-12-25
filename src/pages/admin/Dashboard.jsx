import { Link } from "react-router-dom"
import { adminApi } from "../../api/admin"
import { errorText } from "../../api/clinet"
import { useAsync } from "../../hooks/useAsync"
import { useI18n } from "../../i18n/LanguageContext"
import Alert from "../../components/ui/Alert"
import { Btn, Card, btn } from "../../components/admin/ui"
import PageSkeleton from "../../components/ui/Skeleton"

const TYPES = ["ESP32", "RGBCamera", "ThermalCamera", "AINode"]
const SKELETON = [
    {type: "title"}, 
    {type: "stats", count: 2}, 
    {type: "stats", count:5, cols: 5}, 
    {type: "cards", count: 2}
]

async function loadOverview() {
  const [allFarms, farmers, devices] = await Promise.all(
    [adminApi.farms(), adminApi.farmers(), adminApi.devices()])

  const farms = await Promise.all(allFarms.filter(f => f.isActive).map(async farm => ({
    ...farm,
    houses: (await adminApi.houses(farm.farmId)).filter(h => h.isActive),
    farmer: farmers.find(x => x.isActive && x.farmIds.includes(farm.farmId)),
  })))

  const houseIds = new Set(farms.flatMap(f => f.houses.map(h => h.houseId)))
  const active = devices.filter(d => d.isActive && houseIds.has(d.houseId))
  const sensors = await Promise.all(
    active.filter(d => d.deviceType === "ESP32").map(d => adminApi.sensors(d.deviceId)))

  const counts = TYPES.map(type => [type, active.filter(d => d.deviceType === type).length])
  counts.push(["TemperatureHumidity", sensors.flat().filter(s => s.isActive).length])
  return { farms, counts, total: counts.reduce((sum, [, n]) => sum + n, 0) }
}

const Stat = ({ label, value }) => (
  <Card><p className="text-sm text-muted">{label}</p><p className="text-3xl font-bold">{value}</p></Card>
)

const FarmCard = ({ farm }) => {
  const { t } = useI18n()
  return (
    <Card className="flex h-full flex-col gap-1">
      <h3 className="text-lg font-bold">{farm.name}</h3>
      <p className="text-sm text-muted">{farm.location}</p>
      <p className="text-sm">{t("adm.houseCount", { n: farm.houses.length })}</p>
      <p className="mb-3 break-all text-sm">
        {farm.farmer ? `${farm.farmer.fullName}, ${farm.farmer.email}` : t("adm.noAdmin")}
      </p>
      <Link to={`/admin/farms/${farm.farmId}`} className={`${btn("outline")} mt-auto`}>{t("adm.open")}</Link>
    </Card>
  )
}

export default function Dashboard() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useAsync(loadOverview)

  if (loading) return <PageSkeleton layout={SKELETON} />
  if (error) return (
    <div className="space-y-3">
      <Alert>{errorText(error, t)}</Alert>
      <Btn onClick={reload}>{t("adm.retry")}</Btn>
    </div>
  )

  return (
    <div className="space-y-8 py-4">
      <h1 className="text-3xl font-bold">{t("adm.dashboard")}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label={t("adm.farmCount")} value={data.farms.length} />
        <Stat label={t("adm.deviceCount")} value={data.total} />
      </div>

      <section className="space-y-3">
        <h2 className="font-bold">{t("adm.byType")}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {data.counts.map(([type, n]) => <Stat key={type} label={t(`type.${type}`)} value={n} />)}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{t("adm.farms")}</h2>
          <Link to="/admin/farms/new" className={btn()}>{t("adm.addFarm")}</Link>
        </div>
        {!data.farms.length && <Card className="text-muted">{t("adm.noFarms")}</Card>}
        <ul className="grid gap-4 md:grid-cols-2">
          {data.farms.map(farm => <li key={farm.farmId}><FarmCard farm={farm} /></li>)}
        </ul>
      </section>
    </div>
  )
}