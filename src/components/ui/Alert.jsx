const Alert = ({kind = "danger" , children}) => {
    const styles = {
        danger: "bg-danger-soft text-danger", 
        ok: "bg-ok-soft text-ok", 
        warn: "bg-warn-soft text-warn"
    }

    return <div role ="alert" className={`rounded-lg px-3 py-2 text-sm ${styles[kind]}`}>{children}</div>
}

export default Alert