import { Link } from "react-router-dom"
import { useAuth } from "../auth/AuthContext"
import AppLayout from "../components/ui/AppLayout"
import { useI18n } from "../i18n/LanguageContext"
import { asset } from "../lib/assets"

const NotFound = () => {
    const { user } = useAuth()
    const { t, lang } = useI18n()

    const card = (
        <section className="flex min-h-[36rem] flex-col items-center justify-center rounded-lg bg-[#484c3c] px-6 py-12 text-center font-['IBM_Plex_Sans','IBM_Plex_Sans_Arabic',sans-serif] text-[#faf9f5]">
            <div dir="ltr" className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <img src={asset("404")} alt="" className="w-64 sm:w-72" />
                <div dir={lang === "ar" ? "rtl" : "ltr"}>
                    <p className="text-7xl font-bold">404</p>
                    <h1 className="mt-2 text-3xl font-bold">{t("notfound.title")}</h1>
                </div>
            </div>
            <p className="mt-6 max-w-3xl text-lg">{t("notfound.text")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/" className="rounded-md bg-[#faf9f5] px-7 py-4 font-bold text-[#1f2d24]">{t("notfound.home")}</Link>
                <Link to="/alerts" className={`rounded-md px-7 py-4 ${lang === "ar" ? "border border-white/40" : "bg-primary font-bold"}`}>{t("notfound.alerts")}</Link>
            </div>
        </section>
    )

    return user ? <AppLayout>{card}</AppLayout> : <main className="mx-auto max-w-6xl p-4">{card}</main>
}

export default NotFound
