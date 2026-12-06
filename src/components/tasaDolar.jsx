import { formatBs } from "../hooks/useTasaDolar"

export function TasaDolar({ tasa, loading, error }) {
  if (loading) return <p className="text-muted">Cargando tasa del día...</p>
  if (error) return <p className="text-muted">Tasa del día no disponible por el momento</p>

  return <p className="text-muted">Tasa del día: Bs. {formatBs(tasa)} por USD</p>
}