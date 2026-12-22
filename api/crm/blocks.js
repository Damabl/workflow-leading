/**
 * Блоки этажа.
 *
 *   GET    — список блоков этажа (?floor_id=) или карточка блока (?id=)
 *   POST   — создать блок или архивировать { action: "archive", id }
 *   PATCH  — изменить блок
 */

import {
  archiveBlock,
  createBlock,
  getBlock,
  listBlocks,
  updateBlock,
} from "../_lib/estate.js"
import { estateBody, mutateEstate, prepareEstate, sendEstate } from "../_lib/estateHttp.js"

export default async function handler(req, res) {
  if (!prepareEstate(req, res, ["GET", "POST", "PATCH"])) return

  if (req.method === "GET") {
    return sendEstate(res, async () => {
      if (req.query?.id) return { block: await getBlock(req.query.id) }
      return { blocks: await listBlocks(req.query?.floor_id) }
    })
  }

  const body = estateBody(req, res)
  if (!body) return

  if (req.method === "POST" && body.action === "archive") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await archiveBlock(body) })))
  }

  if (req.method === "POST") {
    return sendEstate(res, () => mutateEstate(body, async () => ({ building: await createBlock(body) })))
  }

  return sendEstate(res, () => mutateEstate(body, async () => ({ building: await updateBlock(body) })))
}
