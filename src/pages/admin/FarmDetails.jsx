import { useEffect, useReducer } from "react"
import { useParams } from "react-router-dom"
import { adminApi } from "../../api/admin"
import { errorText } from "../../api/clinet"
import { useI18n } from "../../i18n/LanguageContext"
import Alert from "../../components/ui/Alert"
import Field from "../../components/ui/Field"
import HouseCard from "../../components/admin/HouseCard"
import { BackLink, Btn, Card, Secret } from "../../components/admin/ui"
import PageSkeleton from "../../components/ui/Skeleton"

const initialState = {
  status: "loading", farm: null, farmer: null, houses: [], devices: [], sensors: [],
  busy: false, error: null, secret: null,
}

const upsert = (list, key, item) =>
  list.some(x => x[key] === item[key]) ? list.map(x => x[key] === item[key] ? item : x) : [...list, item]
const without = (list, key, id) => list.filter(x => x[key] !== id)

function farmReducer(state, a) {
  const done = { ...state, busy: false }
  switch (a.type) {
    case "loaded": return { ...state, ...a.data, status: "ready" }
    case "loadFailed": return { ...state, status: "failed", error: a.error }
    case "started": return { ...state, busy: true, error: null }
    case "failed": return { ...done, error: a.error }
    case "farmSaved": return { ...done, farm: a.farm }
    case "houseSaved": return { ...done, houses: upsert(state.houses, "houseId", a.house) }
    case "houseRemoved": return { ...done, houses: without(state.houses, "houseId", a.id) }
    case "deviceSaved": return {
      ...done,
      devices: upsert(state.devices, "deviceId", a.device),
      secret: a.apiKey ? { code: a.device.deviceCode, apiKey: a.apiKey } : state.secret,
    }
    case "deviceRemoved": return { ...done, devices: without(state.devices, "deviceId", a.id) }
    case "sensorSaved": return { ...done, sensors: upsert(state.sensors, "sensorId", a.sensor) }
    case "sensorRemoved": return { ...done, sensors: without(state.sensors, "sensorId", a.id) }
    case "secretDismissed": return { ...state, secret: null }
    default: return state
  }
}

const SKELETON = [
    {type: "title"}, 
    {type: "form", fields: 2}, 
    {type: "list", rows: 5}
]

async function loadFarm(farmId) {
  const [farm, houses, devices, farmers] = await Promise.all([
    adminApi.farm(farmId), adminApi.houses(farmId), adminApi.devices(farmId), adminApi.farmers()])
  const active = devices.filter(d => d.isActive)
  const sensors = await Promise.all(
    active.filter(d => d.deviceType === "ESP32").map(d => adminApi.sensors(d.deviceId)))
  return {
    farm,
    farmer: farmers.find(f => f.isActive && f.farmIds.includes(farmId)),
    houses: houses.filter(h => h.isActive),
    devices: active,
    sensors: sensors.flat().filter(s => s.isActive),
  }
}

function useFarm(farmId) {
  const [state, dispatch] = useReducer(farmReducer, initialState)

  useEffect(() => {
    let live = true
    loadFarm(farmId)
      .then(data => live && dispatch({ type: "loaded", data }))
      .catch(error => live && dispatch({ type: "loadFailed", error }))
    return () => { live = false }
  }, [farmId])

  // every mutation: run the request, then dispatch the action it returns
  const run = async request => {
    dispatch({ type: "started" })
    try { dispatch(await request()) }
    catch (error) { dispatch({ type: "failed", error }) }
  }

  const actions = {
    saveFarm: changes => run(async () => ({
      type: "farmSaved", farm: await adminApi.updateFarm(farmId, { ...state.farm, ...changes }) })),
    addHouse: name => run(async () => ({
      type: "houseSaved", house: await adminApi.addHouse(farmId, { name }) })),
    renameHouse: (house, name) => run(async () => ({
      type: "houseSaved", house: await adminApi.updateHouse(house.houseId, { ...house, name }) })),
    removeHouse: id => run(async () => {
      await adminApi.removeHouse(id); return { type: "houseRemoved", id } }),

    addDevice: (houseId, deviceType, deviceName) => run(async () => ({
      type: "deviceSaved", ...await adminApi.addDevice({ houseId, deviceType, deviceName }) })),
    renameDevice: (device, deviceName) => run(async () => ({
      type: "deviceSaved", device: await adminApi.updateDevice(device.deviceId, { ...device, deviceName }) })),
    removeDevice: id => run(async () => {
      await adminApi.removeDevice(id); return { type: "deviceRemoved", id } }),
    newKey: id => run(async () => ({ type: "deviceSaved", ...await adminApi.newKey(id) })),

    addSensor: (deviceId, sensorType) => run(async () => ({
  type: "sensorSaved", sensor: await adminApi.addSensor(deviceId, { sensorType }) })),
    moveSensor: (id, locationDescription) => run(async () => ({
      type: "sensorSaved", sensor: await adminApi.updateSensor(id, { locationDescription }) })),
    removeSensor: id => run(async () => {
      await adminApi.removeSensor(id); return { type: "sensorRemoved", id } }),

    dismissSecret: () => dispatch({ type: "secretDismissed" }),
  }

  return { state, actions }
}

function Farm({ farmId }) {
  const { t } = useI18n()
  const { state, actions } = useFarm(farmId)
  const { status, farm, farmer, houses, devices, sensors, busy, error, secret } = state

  if (status === "loading") return  <PageSkeleton layout={SKELETON} />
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

 const  FarmDetails = () => {
  const { farmId } = useParams()
  return <Farm key={farmId} farmId={Number(farmId)} />
}

export default FarmDetails