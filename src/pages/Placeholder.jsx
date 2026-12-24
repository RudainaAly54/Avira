import { useI18n } from "../i18n/LanguageContext";
const Placeholder = ({titleKey}) => {
    const {t} = useI18n()
    return (
        <section className="py-10 text-center">
            <h1 className="text-2xl font-bold">{t(titleKey)}</h1>
            <p className="mt-2 text-muted">{t("placeholder.soon")}</p>
        </section>
    )
}

export default Placeholder