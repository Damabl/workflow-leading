/**
 * Площади CRM в сотых долях м².
 *
 * Считаем целыми числами: 0,01 м² не должен теряться в двоичной дроби.
 * Принимаем и точку, и запятую — так площадь вводят в русской раскладке.
 */

/** @param {unknown} raw */
export function parseArea(raw) {
  if (raw === null || raw === undefined) return null

  const text = String(raw).trim().replace(/\s/g, "").replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null

  const [whole, fraction = ""] = text.split(".")
  const hundredths = Number(whole) * 100 + Number((fraction + "00").slice(0, 2))
  if (!Number.isSafeInteger(hundredths) || hundredths <= 0) return null
  return hundredths
}

/** Значение из Postgres numeric: строка «2000.00» или число. */
export function areaFromDb(value) {
  if (value === null || value === undefined || value === "") return 0
  const hundredths = parseArea(String(value).replace(".", ","))
  if (hundredths !== null) return hundredths

  /* 0.00 — допустимый остаток, хотя parseArea ноль отклоняет */
  const text = String(value).trim().replace(",", ".")
  if (/^0+(\.0{1,2})?$/.test(text)) return 0
  return 0
}

export function areaToDb(hundredths) {
  return (hundredths / 100).toFixed(2)
}

function formatArea(hundredths) {
  const value = hundredths / 100
  const fraction = hundredths % 100 === 0 ? 0 : 2
  return value.toLocaleString("ru-RU", {
    minimumFractionDigits: fraction,
    maximumFractionDigits: 2,
  })
}

export function formatAreaLabel(hundredths) {
  return `${formatArea(hundredths)} м²`
}

/** Номера офисов: 9 раньше 10, регистр не важен. */
export function compareOfficeNames(left, right) {
  return String(left).localeCompare(String(right), "ru", { numeric: true, sensitivity: "base" })
}

export function namesEqual(left, right) {
  return String(left).trim().toLocaleLowerCase("ru") === String(right).trim().toLocaleLowerCase("ru")
}
