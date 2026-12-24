import { useRef, useState } from "react"
import { adminApi } from "../api/admin"

// Remembers finished steps, so a retry continues where it failed
export function useCreateFarm() {
  const progress = useRef({ farmId: null, account: null, houses: 0, code: `FARM-${Date.now().toString(36).toUpperCase()}` })
  const [state, setState] = useState({ saving: false, error: null, account: null, done: null })

  const create = async form => {
    const p = progress.current
    setState(s => ({ ...s, saving: true, error: null }))
    try {
      const farm = { farmCode: p.code, name: form.name.trim(), location: form.location.trim() }
      if (p.farmId) await adminApi.updateFarm(p.farmId, farm)
      else p.farmId = (await adminApi.createFarm(farm)).farmId

      if (!p.account) {
        await adminApi.createFarmer({
          fullName: form.fullName.trim(), email: form.email.trim(),
          password: form.password, farmIds: [p.farmId],
        })
        p.account = { email: form.email.trim(), password: form.password }
      }

      while (p.houses < Number(form.houses)) {
        await adminApi.addHouse(p.farmId, { name: `House ${p.houses + 1}` })
        p.houses += 1
      }
      setState({ saving: false, error: null, account: p.account, done: p.farmId })
    } catch (error) {
      setState({ saving: false, error, account: p.account, done: null })
    }
  }
  return { ...state, create }
}