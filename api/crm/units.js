/**
 * Офисы и помещения.
 *
 *   GET    — список (?block_id= / ?building_id= / ?archived=1) или карточка (?id=)
 *   POST   — создать, разделить, объединить или архивировать
 *   PATCH  — изменить номер и площадь
 */

import {
  archiveUnit,
  createUnits,
  getUnit,
  listUnits,
  mergeUnits,
  splitUnit,
  updateUnit,
} from "../_lib/estate.js"
import { estateBody, mutateEstate, prepareEstate, sendEstate } from "../_lib/estateHttp.js"

export default async function handler(req, res) {
  if (!prepareEstate(req, res, ["GET", "POST", "PATCH"])) return

  if (req.method === "GET") {
    return sendEstate(res, async () => {
      if (req.query?.id) return { unit: await getUnit(req.query.id) }
      return { units: await listUnits(req.query ?? {}) }
    })
  }

  const body = estateBody(req, res)
  if (!body) return

  if (req.method === "PATCH") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await updateUnit(body) })))
  }

  if (body.action === "split") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await splitUnit(body) })))
  }
  if (body.action === "merge") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await mergeUnits(body) })))
  }
  if (body.action === "archive") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await archiveUnit(body) })))
  }

  return sendEstate(res, () => mutateEstate(body, async () => ({ building: await createUnits(body) })))
}
