import { useI18n } from "../../i18n/LanguageContext";

const Button = ({loading, children, ...props}) => {
const {t} = useI18n ()
return (
    <button
    {...props}
    disabled={loading ||props.disabled}
    className = "w-full rounded-lg bg-primary px-4 py-2.5 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60"
    >
        {loading ? t("common.working") : children}
    </button>
)
} 
export default Button