import { Link } from "react-router-dom";

const TONES = {
    ok: "bg-hero-ok text-on-primary",
    chickens: "bg-hero-chickens text-on-primary", 
    env: "bg-hero-env text-on-primary", 
    offline: "bg-hero-offline text-on-primary",
    empty: "bg-hero-offline text-on-primary"
}

const Rings = ({ status }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className="hidden size-48 shrink-0 md:block" fill="none" stroke="currentColor">
    {[48, 34, 20].map(r => (
      <circle key={r} cx="50" cy="50" r={r} opacity=".5"
        strokeDasharray={status === "offline" || status === "empty" || (status === "chickens" && r === 48) ? "3 3" : undefined} />
    ))}
    {status === "env" && <path d="M50 40 60 58H40Z" fill="currentColor" />}
    {(status === "ok" || status === "chickens") && <circle cx="50" cy="50" r="9" fill="currentColor" />}
  </svg>
)

const StatusHero = ({status, updated, title, text, action}) => {
    return (
        <section className={`flex items-center justify-between gap-8 rounded-lg p-8 md:p-14 ${TONES[status]}`}>
            <div className="max-w-2xl space-y-3">
                <p className="text-sm opacity-80">{updated}</p>
                <h1 className="text-3xl font-bold md:text-5xl">{title}</h1>
                <p className="leading-8">{text}</p>
                {action && (
                    <Link to= {action.to} className="inline-block rounded  border border-ok-soft px-3 py-3 font-semibold">
                        {action.label}
                    </Link>
                )}
            </div>
            <Rings status={status} />
        </section>
    )
}

export default StatusHero