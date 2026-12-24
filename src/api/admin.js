import { api } from "./clinet";

const data = request => request.then(r => r.data)
const get = url => data(api.get(`/api/admin${url}`))
const post = (url, body) => data(api.post(`/api/admin${url}`, body))
const put = (url, body) => data(api.put(`/api/admin${url}`, body))
const  del = url => data(api.delete(`/api/admin${url}`))

export const adminApi = {
    //farms
    farms: () => get("/farms"),
    farm: id => get(`/farms/${id}`),
    createFarm: body => post("/farms", body),
    updateFarm: (id, body) => put(`/farms/${id}`, body), 
    //farmers
    farmers: () => get("/farmers"), 
    createFarmer: body => post("/farmers", body), 
    //houses
    houses: farmId => get(`/farms/${farmId}/houses`), 
    addHouse: (farmId, body) => post(`/farms/${farmId}/houses`, body), 
    updateHouse: (id, body) => put(`/houses/${id}`, body), 
    removeHouse:  id => del(`/houses/${id}`),
    //devices
    devices: farmId => get(farmId ? `/farms/${farmId}/devices` : `"/devices`),
    addDevice: body => post("/devices", body), 
    updateDevice: (id, body) => put(`/device/${id}`, body), 
    removeDevice: id => del(`/devices/${id}`), 
    newKey: id => post(`/devices/${id}/credentials`), 
    //sensors
    sensors: deviceId => get(`/devices/${deviceId}/sensors`), 
    addSensor: (deviceId, body) => post(`/devices/${deviceId}/sensors`, body), 
    updateSensor: (id, body) => put(`/sensors/${id}`, body), 
    removeSensor:  id => del(`/sensors/${id}`)
}
