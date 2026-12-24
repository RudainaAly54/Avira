import { motion } from "framer-motion"
import { useI18n } from "../../i18n/LanguageContext"
import { asset } from "../../lib/assets"
import LanguageSwitcher from "../LanguageSwitcher"

const AuthShell = ({ title, subtitle, children, footer }) => {
  const { t, lang } = useI18n()
  const slide = { type: "spring", stiffness: 120, damping: 20 }

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} className="grid min-h-screen overflow-hidden bg-[#f9f8f4] font-['IBM_Plex_Sans','IBM_Plex_Sans_Arabic',sans-serif] lg:grid-cols-2">
      <motion.section layout="position" transition={slide} className="relative z-10 hidden flex-col justify-center bg-primary p-16 text-on-primary lg:flex">
        <img src={asset(`Logo_${lang}_light`)} alt={t("app.name")} className="w-64 self-start" />
        <h1 className="max-w-lg text-5xl font-bold leading-snug">{t("shell.headline")}</h1>
        <p className="mt-4 max-w-lg text-lg leading-loose opacity-85">{t("shell.tagline")}</p>
        <p className="absolute bottom-8 start-16 text-sm opacity-75">{t("shell.disclaimer")}</p>
      </motion.section>

      <motion.section layout="position" transition={slide} className="flex flex-col p-6">
        <motion.div layout="position" transition={slide} className="self-end"><LanguageSwitcher /></motion.div>
        <div className="flex flex-1 items-center justify-center py-6">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full max-w-md space-y-6 [&_button[type=submit]]:min-h-14 [&_button[type=submit]]:rounded-md [&_input]:min-h-14 [&_input]:rounded-md [&_input]:border-[#d3d0c3] [&_input]:px-4 [&_input]:shadow-none [&_label>span:first-child]:mb-2 [&_label>span:first-child]:font-bold">
            <header>
              <img src={asset(`Logo_${lang}`)} alt={t("app.name")} className="mb-6 w-40 lg:hidden" />
              <h2 className="text-4xl font-bold">{title}</h2>
              <p className="mt-4 text-muted">{subtitle}</p>
            </header>
            {children}
            <p className="border-t border-line pt-6 text-sm text-muted">{footer}</p>
          </motion.div>
        </div>
      </motion.section>
    </main>
  )
}

export default AuthShell
