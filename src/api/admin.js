import { api } from "./clinet"

const data = request => request.then(r => r.data)
const get = url => data(api.get(`/admin${url}`))
const post = (url, body) => data(api.post(`/admin${url}`, body))
const put = (url, body) => data(api.put(`/admin${url}`, body))
const del = url => data(api.delete(`/admin${url}`))

export const adminApi = {
  farms: () => get("/farms"),
  farm: id => get(`/farms/${id}`),
  createFarm: body => post("/farms", body),
  updateFarm: (id, body) => put(`/farms/${id}`, body),

  farmers: () => get("/farmers"),
  createFarmer: body => post("/farmers", body),

  houses: farmId => get(`/farms/${farmId}/houses`),
  addHouse: (farmId, body) => post(`/farms/${farmId}/houses`, body),
  updateHouse: (id, body) => put(`/houses/${id}`, body),
  removeHouse: id => del(`/houses/${id}`),

  devices: farmId => get(farmId ? `/farms/${farmId}/devices` : "/devices"),
  addDevice: body => post("/devices", body),
  updateDevice: (id, body) => put(`/devices/${id}`, body),
  removeDevice: id => del(`/devices/${id}`),
  newKey: id => post(`/devices/${id}/credentials`),

  sensors: deviceId => get(`/devices/${deviceId}/sensors`),
  addSensor: (deviceId, body) => post(`/devices/${deviceId}/sensors`, body),
  updateSensor: (id, body) => put(`/sensors/${id}`, body),
  removeSensor: id => del(`/sensors/${id}`),
}