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

const RANGES = {
    temp: [[15, 40], [24, 30]],
    humidity: [[30, 90], [50, 70]],
    nh3: [[0, 40], [0, 20]],
    co2: [[0, 5000], [0, 3000]]
}
const make = (key, value) => reading(key, value, ...RANGES[key])

// real data: only what the backend actually returns (temperature and humidity)
export const getHomeData = ({latest, cameras, sensors}) => {
    const real = key => {
        const item = latest?.[key]
        const live = item && age(item) <= STALE_MINUTES
        return {
            ...make(key, live ? item.value : null),
            status: live && item.status !== "unknown" ? item.status : null,
            last: item?.value ?? "-"
        }
    }

    const readings = sensors ? [real("temp"), real("humidity")] : []
    const found = [latest?.temp, latest?.humidity].filter(Boolean)

    return {
        minutes: found.length ? Math.min(...found.map(age)) : null,
        readings,
        offline: readings.filter(r => r.value === null).map(r => r.key),
        observation: null,
        cameras,
        sensors
    }
}

// fake data for trying every state: ?demo=ok | env | chickens | offline | empty
export const getDemoData = demo => {
    if (demo === "empty") return {minutes: null, readings: [], offline: [], observation: null, cameras: 0, sensors: 0}

    const readings = [
        make("temp", demo === "env" ? 33.5 : 27.5),
        make("humidity", demo === "env" ? 82 : demo === "offline" ? null : 62),
        make("nh3", 8),
        make("co2", 1800)
    ].map(r => ({...r, last: "-"}))

    return {
        minutes: 2,
        readings,
        offline: readings.filter(r => r.value === null).map(r => r.key),
        observation: {camera: 2, isNew: demo === "chickens"},
        cameras: demo === "offline" ? 3 : 4,
        sensors: demo === "offline" ? 3 : 4
    }
}

const between = (min, max) => Math.floor(min + Math.random() * (max - min + 1))
const STATES = ["ok", "env", "chickens", "offline"]

// a random state (never the same one twice in a row) with random readings
export const getRandomDemo = previous => {
    const others = STATES.filter(s => s !== previous)
    const state = others[between(0, others.length - 1)]
    const values = {
        temp: state === "env" ? between(32, 38) : between(25, 29),
        humidity: state === "offline" ? null : state === "env" ? between(75, 85) : between(52, 68),
        nh3: between(4, 18),
        co2: between(900, 2800)
    }
    const data = getDemoData(state)

    return {
        ...data,
        state,
        minutes: between(0, 5),
        readings: data.readings.map(r => ({...r, value: values[r.key]}))
    }
}

export const getStatus = ({readings, observation, offline, sensors}, isOut) => {
    if (!sensors) return "empty"
    if (readings.some(isOut)) return "env"
    if (observation?.isNew) return "chickens"
    if (offline.length) return "offline"
    return "ok"
}