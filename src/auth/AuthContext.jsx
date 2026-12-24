import { createContext, useCallback, useContext, useEffect, useMemo, useState} from "react";
import { authApi, setUnathorizedHandler, tokenStore } from "../api/clinet";

const AuthCtx = createContext(null)

export const useAuth = () => useContext(AuthCtx)


export const AuthProvider = ({children}) =>{
    const [user, setUser] = useState(null)
    const [ready, setReady] = useState(false)

    const logout = useCallback(() => {
        tokenStore.clear()
        setUser(null)
    }, [])

    useEffect(() => {
        setUnathorizedHandler(logout)
    }, [logout])


    useEffect(() => {
        if(!tokenStore.get()) {
            setReady(true)
            return
        }
        const ctrl = new AbortController()
        authApi.me(ctrl.signal)
        .then(setUser)
        .catch(()=> {})
        .finally(() => {
            if(!ctrl.signal.aborted) setReady(true) 
        })
    return () => ctrl.abort()
    }, [])

    //default logout after 30 mins
    useEffect(() =>{
        const exp = tokenStore.expiry()
        if(!user || !exp) return
        const t = setTimeout(logout, Math.max(exp-Date.now(), 0))
        return () => clearTimeout(t)
    }, [user, logout])

    const login = useCallback(async (email, password) =>{
        const data = await authApi.login(email, password)
        tokenStore.set(data.accessToken, data.expiresStUtc)
        setUser(data.user)
    }, [])

    const value = useMemo(
        () => ({
            user, ready, login, logout, 
            register: authApi.register, 
            isAdmin: !!user?.roles?.includes("Admin"),
        }),
        [user, ready, login, logout]
    )

    return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}