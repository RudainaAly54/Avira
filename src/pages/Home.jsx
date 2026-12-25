import { Link, useSearchParams } from "react-router-dom"
import { api, errorText } from "../api/clinet"
import { useAsync } from "../hooks/useAsync"
import { useI18n } from "../i18n/LanguageContext"
import { getHomeData, getLatest } from "../data/homeMock"
import Alert from "../components/ui/Alert"
import PageSkeleton from "../components/ui/Skeleton"
import StatusHero from "../components/home/StatusHero"
import ReadingRow, { isOut } from "../components/home/ReadingRow"
import { Btn } from "../components/admin/ui"

const PAGE_SIZE = 1000
const SKELETON = [
    {type: "title"}, 
    {type: "list", rows: 4}
]
const ACTIONS = {
    env: ["/alerts", "home.showAlert"], 
    chickens: ["/alerts", "home.showSnapshot"], 
    offline: ["/barns", "home.showDevices"]
}

const loadLatest = async () => {
    const get = page => api.get("/iot/reading", {params: {page, pageSize: PAGE_SIZE}}).then(r=> r.data)
    let data = await get(1)
    if(data.totalReadings > PAGE_SIZE) data = await get(Math.ceil(data.totalReadings / PAGE_SIZE))
    return getLatest(data.items)
}

const getStatus = ({readings, observation, offline}) => {
if(readings.some(isOut)) return "env"
if(observation.isNew) return "chickens"
if(offline.length) return "offline"
return "ok"
}

const Home = () => {
    const {t} = useI18n()
    const [params] = useSearchParams()
    const {data: latest, error, loading, reload} = useAsync(loadLatest)

    if (loading) return <PageSkeleton layout={SKELETON} />
    if(error) return(
        <div className="space-y-3">
            <Alert>{errorText(error,t)}</Alert>
            <Btn onClick= {reload}>{t("adm.retry")}</Btn>
        </div>
    )

    const data = getHomeData(params.get("demo"), latest)
    const {readings, observation, offline, cameras, sensors, minutes} = data
    const status = getStatus(data)
    const list = readings.filter(isOut).map(r => t(`home.${r.key}`)).join(t("home.and"))
    const action = ACTIONS[status]

    return (
        <div className="space-y-10 py-4">
      <StatusHero status={status}
        updated={minutes === null ? t("home.noReadings") : t("home.updated", { n: minutes })}
        title={t(`home.title.${status}`, { list })}
        text={t(`home.text.${status}`, { list })}
        action={action && { to: action[0], label: t(action[1]) }} />

      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">{t("home.now")}</h2>
          <p className="text-sm text-muted">{t("home.legend")}</p>
          <ul>{readings.map(r => <ReadingRow key={r.key} reading={r} />)}</ul>
        </section>

        <aside className="space-y-8">
          {offline.length ? (
            <section>
              <h2 className="text-2xl font-bold">{t("home.offlineTitle")}</h2>
              <ul>
                {offline.map(d => <li key={d} className="border-b border-line py-4">{t(`home.off.${d}`)}</li>)}
              </ul>
            </section>
          ) : (
            <section className="space-y-2 border-b border-line pb-6">
              <h2 className="text-2xl font-bold">{t("home.observation")}</h2>
              <div className="flex h-40 items-end rounded bg-line p-3 text-sm text-muted">
                {t("home.snapshot", { n: observation.camera })}
              </div>
              <p className="text-sm text-muted">{t(observation.isNew ? "home.notReviewed" : "home.reviewed")}</p>
              <p>{t("home.note")}</p>
              <Link to="/alerts" className="font-semibold underline">{t("home.details")}</Link>
            </section>
          )}
          <section>
            <h2 className="text-2xl font-bold">{t("home.devices")}</h2>
            <p>{t("home.deviceCount", { cameras, sensors })}</p>
          </section>
        </aside>
      </div>

      <p className="text-sm text-muted">{t("home.disclaimer")}</p>
    </div>
    )
}
export default Home