import { useCallback, useEffect, useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { Loader2 } from "lucide-react"
import * as api from "./api"
import { LoginScreen } from "./components/LoginScreen"
import { LeadsScreen } from "./components/LeadsScreen"
import { BoardScreen } from "./components/BoardScreen"
import { CrmShell } from "./components/CrmShell"
import { BuildingsScreen } from "./estate/BuildingsScreen"
import { BuildingWorkspace } from "./estate/BuildingWorkspace"

type Access = "checking" | "guest" | "signed-in"

/**
 * Точка входа CRM (маршрут /crm).
 *
 * Экран определяется наличием действующей сессии: сервер решает, пускать ли
 * дальше, а страница только показывает нужное состояние.
 */
function CrmPage() {
  const location = useLocation()
  const [access, setAccess] = useState<Access>("checking")

  /* Служебный экран не должен попадать в поисковую выдачу */
  useEffect(() => {
    document.title = "CRM · TMK WorkFlow"

    const robots = document.createElement("meta")
    robots.setAttribute("name", "robots")
    robots.setAttribute("content", "noindex, nofollow")
    document.head.appendChild(robots)

    return () => robots.remove()
  }, [])

  useEffect(() => {
    let active = true

    api
      .checkSession()
      .then((authenticated) => {
        if (active) setAccess(authenticated ? "signed-in" : "guest")
      })
      .catch(() => {
        if (active) setAccess("guest")
      })

    return () => {
      active = false
    }
  }, [])

  const handleLogin = useCallback(async (password: string) => {
    await api.login(password)
    setAccess("signed-in")
  }, [])

  const handleSignOut = useCallback(() => {
    setAccess("guest")
    /* Выход не должен ломать интерфейс, даже если запрос не дошёл */
    void api.logout().catch(() => undefined)
  }, [])

  if (access === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-50">
        <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
        <span className="sr-only">Проверяем доступ</span>
      </div>
    )
  }

  if (access === "guest") return <LoginScreen onSubmit={handleLogin} />

  return (
    <CrmShell onSignOut={handleSignOut}>
      <CrmScreen path={location.pathname} onSignOut={handleSignOut} />
    </CrmShell>
  )
}

function CrmScreen({ path, onSignOut }: { path: string; onSignOut: () => void }) {
  if (path === "/crm" || path === "/crm/") return <LeadsScreen onSignOut={onSignOut} />
  if (path === "/crm/board" || path === "/crm/funnel") return <BoardScreen onSignOut={onSignOut} />
  if (path === "/crm/archive") return <LeadsScreen onSignOut={onSignOut} scope="archive" />
  if (path === "/crm/buildings") return <BuildingsScreen onSignOut={onSignOut} />
  if (/^\/crm\/buildings\/\d+$/.test(path)) return <BuildingWorkspace onSignOut={onSignOut} />
  return <Navigate to="/crm" replace />
}

export default CrmPage
