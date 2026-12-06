import { useEffect, useState } from "react"

const TASA_URL = "https://ve.dolarapi.com/v1/dolares/oficial"

// La petición se guarda para que, aunque varios componentes usen el hook, solo se haga una
let tasaPromise = null

const obtenerTasaDolar = () => {
  if (!tasaPromise) {
    tasaPromise = fetch(TASA_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Error al obtener la tasa")
        return response.json()
      })
      .then((data) => {
        const tasa = Number(data.promedio)
        if (!Number.isFinite(tasa) || tasa <= 0) throw new Error("Tasa inválida")
        return tasa
      })
      .catch((error) => {
        tasaPromise = null // permite reintentar la próxima vez
        throw error
      })
  }
  return tasaPromise
}

export const formatBs = (value) =>
  value.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

export function useTasaDolar() {
  const [state, setState] = useState({ tasa: null, loading: true, error: false })

  useEffect(() => {
    let cancelado = false

    obtenerTasaDolar()
      .then((tasa) => {
        if (!cancelado) setState({ tasa, loading: false, error: false })
      })
      .catch((error) => {
        console.error("Error al obtener la tasa:", error)
        if (!cancelado) setState({ tasa: null, loading: false, error: true })
      })

    return () => {
      cancelado = true
    }
  }, [])

  return state
}