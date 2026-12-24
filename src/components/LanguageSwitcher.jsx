import { motion } from "framer-motion";
import { useI18n } from "../i18n/LanguageContext";

const LanguageSwitcher = () => {
  const { lang, setLang } = useI18n();
  const isArabic = lang === "ar";

  return (
    <motion.button
      whileTap={{ scale: 0.93 }}
      type="button"
      dir="ltr"
      role="switch"
      aria-checked={isArabic}
      aria-label="العربية"
      onClick={() => setLang(isArabic ? "en" : "ar")}
      className="relative grid h-10 w-32 shrink-0 grid-cols-2 items-center rounded-full border border-line bg-surface p-1 text-sm font-semibold"
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-primary"
        initial={false}
        animate={{ x: isArabic ? "100%" : "0%" }}
        transition={{ type: "spring", stiffness: 350, damping: 22 }}
      />
      <span className={`relative transition-colors duration-500 ${isArabic ? "text-muted" : "text-on-primary"}`}>EN</span>
      <span className={`relative transition-colors duration-500 ${isArabic ? "text-on-primary" : "text-muted"}`}>عربي</span>
    </motion.button>
  );
};

export default LanguageSwitcher;