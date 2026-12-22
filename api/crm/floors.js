/**
 * Этажи бизнес-центра.
 *
 *   GET    — список этажей БЦ (?building_id=) или карточка этажа (?id=)
 *   POST   — создать этаж или архивировать { action: "archive", id }
 *   PATCH  — изменить этаж
 */

import {
  archiveFloor,
  createFloor,
  getFloor,
  listFloors,
  updateFloor,
} from "../_lib/estate.js"
import { estateBody, mutateEstate, prepareEstate, sendEstate } from "../_lib/estateHttp.js"

export default async function handler(req, res) {
  if (!prepareEstate(req, res, ["GET", "POST", "PATCH"])) return

  if (req.method === "GET") {
    return sendEstate(res, async () => {
      if (req.query?.id) return { floor: await getFloor(req.query.id) }
      return { floors: await listFloors(req.query?.building_id) }
    })
  }

  const body = estateBody(req, res)
  if (!body) return

  if (req.method === "POST" && body.action === "archive") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await archiveFloor(body) })))
  }

  if (req.method === "POST") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await createFloor(body) })))
  }

  return sendEstate(res, () => mutateEstate(body, async () => ({ building: await updateFloor(body) })))
}
