/** Общий вход для функций управления арендой: сессия, база, ошибки. */

import { requireSession } from "./auth.js"
import { isDatabaseConfigured } from "./db.js"
import { json, methodNotAllowed, readBody } from "./http.js"
import { EstateError, withIdempotency } from "./estate.js"

export function prepareEstate(req, res, methods) {
  if (!requireSession(req, res)) return null
  if (!isDatabaseConfigured()) {
    json(res, 503, { error: "CRM не настроена: не задан DATABASE_URL" })
    return null
  }
  if (!methods.includes(req.method)) {
    methodNotAllowed(res, methods)
    return null
  }
  return true
}

export function estateBody(req, res) {
  const body = readBody(req)
  if (!body || typeof body !== "object") {
    json(res, 400, { error: "Некорректный запрос" })
    return null
  }
  return body
}

export async function sendEstate(res, work) {
  try {
    const payload = await work()
    return json(res, 200, payload)
  } catch (error) {
    if (error instanceof EstateError) {
      return json(res, error.status, { error: error.message, ...error.extra })
    }
    console.error("Ошибка CRM аренды", error)
    return json(res, 500, { error: "Не удалось выполнить операцию" })
  }
}

export const mutateEstate = (body, work) => withIdempotency(body?.idempotency_key, work)
