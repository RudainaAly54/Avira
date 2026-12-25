import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { authApi, setUnathorizedHandler, tokenStore } from "../api/clinet"

const AuthCtx = createContext(null)

export const useAuth = () => useContext(AuthCtx)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(() => !tokenStore.get())

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnathorizedHandler(logout)
  }, [logout])

  useEffect(() => {
    if (!tokenStore.get()) return
    const ctrl = new AbortController()
    authApi.me(ctrl.signal)
      .then(setUser)
      .catch(() => {})
      .finally(() => { if (!ctrl.signal.aborted) setReady(true) })
    return () => ctrl.abort()
  }, [])

  // logout when the token expires
  useEffect(() => {
    const exp = tokenStore.expiry()
    if (!user || !exp) return
    const timer = setTimeout(logout, Math.max(exp - Date.now(), 0))
    return () => clearTimeout(timer)
  }, [user, logout])

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    tokenStore.set(data.accessToken, data.expiresAtUtc)
    setUser(data.user)
  }, [])

  const value = useMemo(
    () => ({ user, ready, login, logout, isAdmin: !!user?.roles?.includes("Admin") }),
    [user, ready, login, logout]
  )

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}