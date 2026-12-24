import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import {GuestRoute, ProtectedRoute} from "./auth/guards"
import AppLayout from "./components/ui/AppLayout"
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Placeholder from "./pages/Placeholder"
import { useI18n } from "./i18n/LanguageContext";

const Register =  lazy(() => import("./pages/Register"))
const Admin = lazy(() => import("./pages/Admin"))

export default function App() {
  const {t} = useI18n()
  return(
    <Suspense fallback={<p className="p-10 text-center text-muted">{t("common.loading")}</p>}>
    <Routes>
      <Route element = {<GuestRoute/>}>
      <Route path="/login" element = {<Login/>}/>
      <Route path="/register" element = {<Register/>}/>
      </Route>

      <Route element={<ProtectedRoute/>}>
      <Route element={<AppLayout/>}>

      <Route path="/" element={<Placeholder titleKey="nav.home" />} />
<Route path="/barns" element={<Placeholder titleKey="nav.barns" />} />
<Route path="/alerts" element={<Placeholder titleKey="nav.alerts" />} />
<Route path="/history" element={<Placeholder titleKey="nav.history" />} />

<Route element= {<ProtectedRoute roles={["Admin"]}/>}>
<Route path="/admin" element={<Admin/>}></Route>
</Route>
      </Route>
      </Route>

      <Route path="*" element={<NotFound/>}></Route>
    </Routes>
  </Suspense>
  )
}