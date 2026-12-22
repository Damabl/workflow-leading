/**
 * Бизнес-центры.
 *
 *   GET    — список карточек или один БЦ с этажами, блоками и офисами (?id=)
 *   POST   — создать БЦ или архивировать { action: "archive", id }
 *   PATCH  — изменить БЦ
 */

import {
  archiveBuilding,
  createBuilding,
  getBuilding,
  listBuildings,
  updateBuilding,
} from "../_lib/estate.js"
import { estateBody, mutateEstate, prepareEstate, sendEstate } from "../_lib/estateHttp.js"

export default async function handler(req, res) {
  if (!prepareEstate(req, res, ["GET", "POST", "PATCH"])) return

  if (req.method === "GET") {
    return sendEstate(res, async () => {
      if (req.query?.id) return { building: await getBuilding(req.query.id) }
      return { buildings: await listBuildings() }
    })
  }

  const body = estateBody(req, res)
  if (!body) return

  if (req.method === "POST" && body.action === "archive") {
    return sendEstate(res, () => mutateEstate(body, () => archiveBuilding(body)))
  }

  if (req.method === "POST") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await createBuilding(body) })))
  }

  return sendEstate(res, () => mutateEstate(body, async () => ({ building: await updateBuilding(body) })))
}
