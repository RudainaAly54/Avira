import axios, { create } from "axios";
const KEYS = {token: "accessToken", exp: "expiresAtUtc"}
//export 
const tokenStore = {
    get: () => sessionStorage.getItem(KEYS.token),
    expiry: () => {const e = sessionStorage.getItem(KEYS.exp)
        return e ? new Date(e).getTime() : null}, 
        set: (token, expiresAtUtc) => {sessionStorage.setItem(KEYS.token, token)
            sessionStorage.setItem(KEYS.exp, expiresAtUtc)
        }, 
        clear: () => {sessionStorage.removeItem(KEYS.token)
            sessionStorage.removeItem(KEYS.exp)
        }
    }
    //export 
            const api = axios.create({
            baseURL: import.meta.env.VITE_API_URL, 
            timeout:15000
        })
let onUnauthorized = () => {}
//export 
const setUnathorizedHandler = (fn) => {onUnauthorized = fn}
api.interceptors.request.use((cfg) => {
    const t = tokenStore.get();
    if (t) cfg.headers.Authorization = `Bearer ${t}`
    return  cfg
})

// 401
api.interceptors.response.use(
    r => r, 
    err => {
        if(err.response?.status === 401 && tokenStore.get()) onUnauthorized()
            return Promise.reject(err)
    })

    //Readable Probelm details
    //export 
    const parseError = (err) => {
        const d = err.response?.data
        const status = err.response?.status
        const fields = {}
        if(d?.errors && typeof d.errors === "object") {
            for (let [k, v] of Object.entries(d.errors)) {
                fields[k.charAt(0).toLowerCase() + k.slice(1)] = Array.isArray(v) ? v[0] : v
            }
        }
         let key = "errors.unknown"
  if (!err.response) key = "errors.network"
  else if (status >= 500) key = "errors.server"
  else if (status === 429) key = "errors.tooMany"
  return { status, fields, key }
    }

    //export 
    const authApi = {
        login: (email, password) => api.post("/api/auth/login", {email, password}).then(r => r.data),
        register: payload => api.post("/api/auth/register", payload).then(r => r.data), 
        me: signal => api.get("/api/auth/register", {signal}).then(r=> r.data), 
      createActivationCode: farmId => api.post(`/api/admin/farms/${farmId}/activation-codes`).then(r => r.data)
    }

    export {tokenStore, api, setUnathorizedHandler, parseError, authApi}