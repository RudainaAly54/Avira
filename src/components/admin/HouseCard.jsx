import { useState } from "react"
import { useI18n } from "../../i18n/LanguageContext"
import { Btn, Card, InlineText } from "./ui"
import ConfirmDialog from "./ConfirmDialog"

const SECTIONS = [
  { title: "adm.controllers", types: ["ESP32"] },
  { title: "adm.aiNodes", types: ["AINode"] },
  { title: "adm.cameras", types: ["RGBCamera", "ThermalCamera"] },
]

 const  HouseCard = ({ house, devices, sensors, busy, actions }) => {
  const { t } = useI18n()
  const [pending, setPending] = useState(null)

  const askRemove = (name, onConfirm) => setPending({
    message: t("adm.confirmRemove", { name }),
    confirmLabel: t("adm.remove"),
    onConfirm,
  })

  const askNewKey = onConfirm => setPending({
    message: t("adm.confirmKey"),
    confirmLabel: t("adm.newKey"),
    onConfirm,
  })

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <InlineText label={t("adm.houseName")} value={house.name} onSave={n => actions.renameHouse(house, n)} />
        <Btn variant="danger" disabled={busy || devices.length > 0}
          onClick={() => askRemove(house.name, () => actions.removeHouse(house.houseId))}>
          {t("adm.removeHouse")}
        </Btn>
        {devices.length > 0 && <p className="w-full text-xs text-muted">{t("adm.removeDevicesFirst")}</p>}
      </div>

      {SECTIONS.map(({ title, types }) => (
        <section key={title} className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold">{t(title)}</h3>
            <div className="flex gap-2">
              {types.map(type => (
                <Btn key={type} disabled={busy} onClick={() => actions.addDevice(house.houseId, type,
                  `${type} ${devices.filter(d => d.deviceType === type).length + 1}`)}>
                  + {t(`type.${type}`)}
                </Btn>
              ))}
            </div>
          </div>

          {devices.filter(d => types.includes(d.deviceType)).map(device => (
            <div key={device.deviceId} className="space-y-2 rounded-lg border border-line p-3">
              <div className="flex flex-wrap items-center gap-2">
                <InlineText label={t("adm.deviceName")} value={device.deviceName}
                  onSave={n => actions.renameDevice(device, n)} />
                <code dir="ltr" className="text-sm text-muted">{device.deviceCode}</code>
                {device.deviceType === "ESP32" && (
                  <Btn variant="outline" disabled={busy}
                    onClick={() => askNewKey(() => actions.newKey(device.deviceId))}>
                    {t("adm.newKey")}
                  </Btn>
                )}
                <Btn variant="danger" disabled={busy}
                  onClick={() => askRemove(device.deviceName, () => actions.removeDevice(device.deviceId))}>
                  {t("adm.remove")}
                </Btn>
              </div>

              {device.deviceType === "ESP32" && (
                <>
                  {sensors.filter(s => s.deviceId === device.deviceId).map(s => (
                    <div key={s.sensorId} className="flex flex-wrap items-center gap-2 rounded-lg bg-bg p-2 text-sm">
                      <span>{t(`type.${s.sensorType}`)} <code dir="ltr">{s.sensorCode} (ID {s.sensorId})</code></span>
                      <InlineText required={false} label={t("adm.sensorPlace")}
                        value={s.locationDescription ?? ""} onSave={v => actions.moveSensor(s.sensorId, v)} />
                      <Btn variant="danger" disabled={busy}
                        onClick={() => askRemove(s.sensorCode, () => actions.removeSensor(s.sensorId))}>
                        {t("adm.remove")}
                      </Btn>
                    </div>
                  ))}
                 <div className="flex flex-wrap items-center gap-2">
  {["TemperatureHumidity", "NH3", "CO2"].map(type => (
    <Btn key={type} variant="outline" disabled={busy}
      onClick={() => actions.addSensor(device.deviceId, type)}>
      + {t(`type.${type}`)}
    </Btn>
  ))}
</div>
                </>
              )}
            </div>
          ))}
        </section>
      ))}

     {pending && <ConfirmDialog {...pending} onClose={() => setPending(null)} />}
    </Card>
  )
}
export default HouseCard