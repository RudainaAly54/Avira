import { useEffect, useState } from "react"

// `load` must be stable (defined outside the component)
export function useAsync(load) {
  const [state, setState] = useState({ loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    load()
      .then(data => live && setState({ data }))
      .catch(error => live && setState({ error }))
    return () => { live = false }
  }, [load, attempt])

  const reload = () => {
    setState({ loading: true })
    setAttempt(n => n + 1)
  }
  return { ...state, reload }
}