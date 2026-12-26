import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { api } from "../api/clinet"
import { useAsync } from "../hooks/useAsync"
import { useAuth } from "../auth/AuthContext"
import { useI18n } from "../i18n/LanguageContext"
import { getDemoData, getHomeData, getLatest, getRandomDemo, getStatus } from "../data/homeMock"
import ErrorState from "../components/ui/ErrorState"
import PageSkeleton from "../components/ui/Skeleton"
import StatusHero from "../components/home/StatusHero"
import ReadingRow, { isOut } from "../components/home/ReadingRow"

const PAGE_SIZE = 1000
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL?.toLowerCase()
const SKELETON = [
    {type: "title"}, 
    {type: "list", rows: 4}
]
const ACTIONS = {
    env: ["/alerts", "home.showAlert"],
    chickens: ["/alerts", "home.showSnapshot"]
}
const DEMOS = ["ok", "env", "chickens", "offline", "empty"]

const get = (url, params) => api.get(url, {params}).then(r => r.data)

const loadLatest = async () => {
    const page = n => get("/iot/readings", {page: n, pageSize: PAGE_SIZE})
    let data = await page(1)
    if (data.totalReadings > PAGE_SIZE) data = await page(Math.ceil(data.totalReadings / PAGE_SIZE))
    return getLatest(data.items)
}

const loadHome = async () => {
    const farms = await get("/my/farms")
    const devices = (await Promise.all(farms.map(f => get(`/my/farms/${f.farmId}/devices`))))
        .flat().filter(d => d.isActive)
    const sensorLists = await Promise.all(devices.filter(d => d.deviceType === "ESP32")
        .map(d => get(`/my/devices/${d.deviceId}/sensors`)))
    const sensors = sensorLists.flat().filter(s => s.isActive).length
    const cameras = devices.filter(d => d.deviceType.endsWith("Camera")).length
    return {latest: sensors ? await loadLatest() : null, cameras, sensors}
}

// random data for the demo account only: picked once per page load
const useRandomDemo = active => {
    // the last state is remembered so that a refresh always shows a different one
    const [data] = useState(() => getRandomDemo(sessionStorage.getItem("demoState")))

    useEffect(() => {
        if (active) sessionStorage.setItem("demoState", data.state)
    }, [active, data])

    return active ? data : null
}

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1)

const Home = () => {
    const {t} = useI18n()
    const [params] = useSearchParams()
    const {data: home, error, loading, reload} = useAsync(loadHome)
    const {user} = useAuth()
    const random = useRandomDemo(Boolean(DEMO_EMAIL) && user?.email?.toLowerCase() === DEMO_EMAIL)

    if (!random && loading) return <PageSkeleton layout={SKELETON} />
    if (!random && error) return <ErrorState error={error} onRetry={reload} />

    // demo states work in `npm run dev` only, never in the production build
    const demo = import.meta.env.DEV && DEMOS.includes(params.get("demo")) ? params.get("demo") : null
    const data = random ?? (demo ? getDemoData(demo) : getHomeData(home))
    const {readings, observation, offline, cameras, sensors, minutes} = data
    const status = getStatus(data, isOut)
    // cameras without sensors needs its own wording
    const copy = status === "empty" && cameras ? "nosensors" : status
    const list = readings.filter(isOut).map(r => t(`home.short.${r.key}`)).join(t("home.and"))
    const action = ACTIONS[status]

    // the full design wording mentions cameras, gases and the flock, which only the sample data has
    const sample = observation !== null
    const out = readings.filter(isOut)
    const parts = out.map((r, i) => t(`home.part.${i ? "next" : "first"}.${r.key}`, {
        value: r.value,
        limit: r.value > r.safe[1] ? r.safe[1] : r.safe[0]
    })).join(t("home.partJoin"))

    const titleKey = status === "env" ? `env.${out.length > 1 ? "many" : "one"}` : copy
    let textKey = copy
    const sensorList = offline.map(d => t(`home.sensor.${d}`)).join(t("home.and"))
    if (sample && ["ok", "env", "offline"].includes(status)) textKey = `${status}.sample`
    else if (status === "offline") textKey = `offline.${offline.length > 1 ? "many" : "one"}`

    const updated = () => {
        if (minutes === null) return t("home.noReadings")
        const form = minutes === 0 ? "now" : minutes === 1 ? "one" : minutes === 2 ? "two" : minutes <= 10 ? "few" : "many"
        return t(`home.updated.${form}`, {n: minutes})
    }

    return (
        <div className="space-y-10 py-4">
      <StatusHero status={status}
        updated={updated()}
        title={capitalize(t(`home.title.${titleKey}`, { list }))}
        text={capitalize(t(`home.text.${textKey}`, { list: status === "offline" ? sensorList : list, parts, n: observation?.camera }))}
        action={action && { to: action[0], label: t(action[1]) }} />

      {status !== "empty" && <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">{t("home.now")}</h2>
          <p className="text-sm text-muted">{t("home.legend")}</p>
          <ul>{readings.map(r => <ReadingRow key={r.key} reading={r} />)}</ul>
        </section>

        <aside className="space-y-8">
          {offline.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">{t("home.offlineTitle")}</h2>
              <ul>
                {offline.map(d => <li key={d} className="border-b border-line py-4">{t(`home.off.${d}`)}</li>)}
              </ul>
            </section>
          )}
          {observation && (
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
      </div>}

      <p className="text-sm text-muted">{t("home.disclaimer")}</p>
    </div>
    )
}
export default Home