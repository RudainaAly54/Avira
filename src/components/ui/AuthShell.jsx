import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useI18n } from "../../i18n/LanguageContext"
import { asset } from "../../lib/assets"
import LanguageSwitcher from "../LanguageSwitcher"

const INTRO_MS = 2200

const AuthShell = ({ title, subtitle, children, footer }) => {
  const { t, lang } = useI18n()
  const [intro, setIntro] = useState(true)
  const slide = { type: "spring", stiffness: 90, damping: 18 }

  useEffect(() => {
    if (!intro) return
    const id = setTimeout(() => setIntro(false), INTRO_MS)
    return () => clearTimeout(id)
  }, [intro])

  const fadeIn = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 0.5 } }

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} className="grid min-h-screen overflow-hidden bg-[#f9f8f4] font-['IBM_Plex_Sans','IBM_Plex_Sans_Arabic',sans-serif] lg:grid-cols-2">
      {/* desktop: full screen first, then shrinks to its half */}
      <motion.section data-swaps-panels layout layoutDependency={`${intro}-${lang}`} transition={slide} className={intro
        ? "fixed inset-0 z-20 hidden flex-col items-center justify-center bg-primary lg:flex"
        : "relative z-10 hidden flex-col justify-center bg-primary p-16 text-on-primary lg:col-start-1 lg:row-start-1 lg:flex"}>
        {/* radar rings around the logo */}
        {intro && [0, 0.4, 0.8].map(delay => (
          <motion.span key={delay} aria-hidden="true" className="absolute size-96 rounded-full border-2 border-white/30"
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 2, opacity: [0, 1, 0] }}
            transition={{ duration: 1.6, delay, repeat: Infinity, ease: "easeOut" }} />
        ))}
        <motion.img layout layoutDependency={intro} src={asset(`Logo_${lang}_light`)} alt={t("app.name")}
          initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={slide}
          className={intro ? "w-96" : "w-64 self-start"} />
        {!intro && (
          <div>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="max-w-lg text-5xl font-bold leading-snug">{t("shell.headline")}</motion.h1>
            <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 0.85, y: 0 }} transition={{ delay: 0.8 }}
              className="mt-4 max-w-lg text-lg leading-loose">{t("shell.tagline")}</motion.p>
          </div>
        )}
        {!intro && <motion.p {...fadeIn} className="absolute bottom-8 start-16 text-sm opacity-75">{t("shell.disclaimer")}</motion.p>}
      </motion.section>

      {/* mobile: green screen slides away to the side */}
      <AnimatePresence>
        {intro && (
          <motion.div exit={{ x: lang === "ar" ? "100%" : "-100%" }} transition={{ duration: 0.6, ease: "easeInOut" }}
            className="fixed inset-0 z-30 grid place-items-center bg-primary lg:hidden">
            <img src={asset(`Logo_${lang}_light`)} alt={t("app.name")} className="w-56" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.section layout="position" layoutDependency={lang} transition={slide} className="flex flex-col p-6 lg:col-start-2 lg:row-start-1">
        <div className="self-end"><LanguageSwitcher /></div>
        <div className="flex flex-1 items-center justify-center py-6">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={intro ? { opacity: 0, y: 40 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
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