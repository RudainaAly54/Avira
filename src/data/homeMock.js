const reading = (key, value, scale, safe) => ({key, value, scale, safe})
const STALE_MINUTES = 10
export const getLatest = (items) => {
    const newest = items.at(-1)
    if (!newest) return null
    const find = parameter => items.findLast(i => i.houseId === newest.houseId && i.parameter === parameter)
    return {
        temp: find("Temperature"),
        humidity: find("Humidity")
    }
}

const age = item => Math.max(0, Math.round((Date.now() - new Date(item.timestamp).getTime())/60000))

export const getHomeData = (demo, latest) => {
    const real = (key, scale, safe) => {
        const item = latest?.[key]
        const live = item && age(item) <= STALE_MINUTES
        return {
            ...reading(key, live ? item.value: null, scale, safe), 
            status: live && item.status !== "unknown" ? item.status: null, 
            last: item?.value ?? "-"
        }
    }

    const readings = [
        real("temp", [15, 40], [24, 30]), 
        reading("humidity", 62, [30, 90], [50, 70]), // mock
        reading("nh3", 8, [0, 40], [0, 20]),  //mock
        reading("co2", 1800, [0, 5000], [0, 3000]) //mocl
    ]

    const found = [latest?.temp].filter(Boolean)
    const offline= readings.filter(r => r.value === null).map(r=> r.key)
    return {
        minutes: found.length ? Math.min(...found.map(age)) : null, 
        readings, 
        offline, 
        observation: {camera: 2, isNew: demo === "chickens"}, //mock
        cameras: 4, //mock
        sensors: 4 - offline.length //mock
    }
}