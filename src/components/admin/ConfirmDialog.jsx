import { useEffect, useRef } from "react"
import { useI18n } from "../../i18n/LanguageContext"
import { Btn } from "./ui"

export default function ConfirmDialog({ message, confirmLabel, onConfirm, onClose }) {
  const { t } = useI18n()
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog ref={ref} onCancel={onClose}
      className="m-auto w-[min(90vw,24rem)] rounded-xl border border-line bg-surface p-5 shadow-xl backdrop:bg-black/50">
      <p className="mb-5 font-semibold">{message}</p>
      <div className="flex justify-end gap-2">
        <Btn variant="outline" autoFocus onClick={onClose}>{t("adm.cancel")}</Btn>
        <Btn onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Btn>
      </div>
    </dialog>
  )
}