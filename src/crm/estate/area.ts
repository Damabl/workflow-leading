export { parseArea } from "@shared/area.js"

import { formatAreaLabel } from "@shared/area.js"

export const areaText = (hundredths: number) => formatAreaLabel(hundredths)

/** Поле ввода показывает площадь без «м²», чтобы её удобно править. */
export function areaInputValue(hundredths: number) {
  const whole = Math.trunc(hundredths / 100)
  const fraction = hundredths % 100
  return fraction === 0 ? String(whole) : `${whole},${String(fraction).padStart(2, "0")}`
}
