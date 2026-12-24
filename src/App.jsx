import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { useAuth } from "./auth/AuthContext"
import { GuestRoute, ProtectedRoute } from "./auth/guards"
import AppLayout from "./components/ui/AppLayout"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import Placeholder from "./pages/Placeholder"
import { useI18n } from "./i18n/LanguageContext"

const Dashboard = lazy(() => import("./pages/admin/Dashboard"))
const AddFarm = lazy(() => import("./pages/admin/AddFarm"))
const FarmDetails = lazy(() => import("./pages/admin/FarmDetails"))

function Home() {
  const { isAdmin } = useAuth()
  return isAdmin ? <Navigate to="/admin" replace /> : <Placeholder titleKey="nav.home" />
}

export default function App() {
  const { t } = useI18n()

  return (
    <Suspense fallback={<p className="p-10 text-center text-muted">{t("common.loading")}</p>}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/barns" element={<Placeholder titleKey="nav.barns" />} />
            <Route path="/alerts" element={<Placeholder titleKey="nav.alerts" />} />
            <Route path="/history" element={<Placeholder titleKey="nav.history" />} />

            <Route element={<ProtectedRoute roles={["Admin"]} />}>
              <Route path="/admin" element={<Dashboard />} />
              <Route path="/admin/farms/new" element={<AddFarm />} />
              <Route path="/admin/farms/:farmId" element={<FarmDetails />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}