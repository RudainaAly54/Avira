import { useEffect, useReducer } from "react"
import { adminApi } from "../api/admin"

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

export function useFarm(farmId) {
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

    addSensor: deviceId => run(async () => ({
      type: "sensorSaved", sensor: await adminApi.addSensor(deviceId, { sensorType: "TemperatureHumidity" }) })),
    moveSensor: (id, locationDescription) => run(async () => ({
      type: "sensorSaved", sensor: await adminApi.updateSensor(id, { locationDescription }) })),
    removeSensor: id => run(async () => {
      await adminApi.removeSensor(id); return { type: "sensorRemoved", id } }),

    dismissSecret: () => dispatch({ type: "secretDismissed" }),
  }
  return { state, actions }
}