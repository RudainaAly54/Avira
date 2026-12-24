
const Field = ({label, error, hint, ...props}) => {
    return  (
        <label className="block">
            <span className="mb-1 block text-sm font-semibold">
                {label}
            </span>
            <input 
            {...props}
           aria-invalid= {!!error}
            className={`w-full rounded-lg border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/40 ${
          error ? "border-danger" : "border-line"} shadow-xs
        }`}
            />
            {hint && !error && <span className="mt-2 block text-xs text-muted">{hint}</span>}
            {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
        </label>
    )
}

export default Field