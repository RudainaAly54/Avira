import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { useAuth } from "./auth/AuthContext"
import { GuestRoute, ProtectedRoute } from "./auth/guards"
import AppLayout from "./components/ui/AppLayout"
import PageSkeleton from "./components/ui/Skeleton"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import Placeholder from "./pages/Placeholder"

const FarmerHome = lazy(() => import("./pages/Home"))
const Barns = lazy(() => import("./pages/Barns"))
const ChangePassword = lazy(() => import("./pages/ChangePassword"))
const Dashboard = lazy(() => import("./pages/admin/Dashboard"))
const AddFarm = lazy(() => import("./pages/admin/AddFarm"))
const FarmDetails = lazy(() => import("./pages/admin/FarmDetails"))

function Home() {
  const { isAdmin } = useAuth()
  return isAdmin ? <Navigate to="/admin" replace /> : <FarmerHome />
}

export default function App() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/barns" element={<Barns />} />
            <Route path="/alerts" element={<Placeholder titleKey="nav.alerts" />} />
            <Route path="/history" element={<Placeholder titleKey="nav.history" />} />
            <Route path="/password" element={<ChangePassword />} />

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