/**
 * Управление арендой, этап 1: бизнес-центры, этажи, блоки и офисы.
 *
 * Остатки считаются здесь из актуальных записей, а не хранятся отдельным полем.
 * Разделение и объединение идут в одной транзакции с блокировкой родителя:
 * две вкладки не могут занять один и тот же остаток.
 */

import { db, ensureSchema } from "./db.js"
import { BUILDINGS } from "../../shared/crm.js"
import {
  areaFromDb,
  areaToDb,
  compareOfficeNames,
  namesEqual,
  parseArea,
} from "../../shared/area.js"

export class EstateError extends Error {
  constructor(message, status = 400, extra = {}) {
    super(message)
    this.name = "EstateError"
    this.status = status
    this.extra = extra
  }
}

const CATALOG = new Set(BUILDINGS)

const trimmed = (value) => String(value ?? "").trim()

function requireId(value, label) {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) throw new EstateError(`Не указан ${label}`)
  return id
}

function requireText(value, label, max = 120) {
  const text = trimmed(value).slice(0, max)
  if (!text) throw new EstateError(`Укажите ${label}`)
  return text
}

function requireArea(value, label = "площадь") {
  const hundredths = parseArea(value)
  if (hundredths === null) {
    throw new EstateError(`Укажите ${label} положительным числом с точностью до 0,01 м²`)
  }
  return hundredths
}

function optionalPhoto(value) {
  const text = trimmed(value).slice(0, 500)
  return text || null
}

function optionalCatalog(value) {
  const text = trimmed(value)
  if (!text) return null
  if (!CATALOG.has(text)) throw new EstateError("Неизвестный объект каталога сайта")
  return text
}

function isUniqueViolation(error) {
  return error && typeof error === "object" && error.code === "23505"
}

function throwUnique(error, message) {
  if (isUniqueViolation(error)) throw new EstateError(message)
  throw error
}

async function withSchema(work) {
  await ensureSchema()
  return work(db())
}

function buildingRow(row) {
  return {
    id: Number(row.id),
    catalog_key: row.catalog_key,
    name: row.name,
    address: row.address,
    total_area: areaFromDb(row.total_area),
    rentable_area: areaFromDb(row.rentable_area),
    photo_url: row.photo_url,
    revision: Number(row.revision),
    created_at: row.created_at,
    updated_at: row.updated_at,
    archived_at: row.archived_at,
  }
}

function floorRow(row) {
  return {
    id: Number(row.id),
    building_id: Number(row.building_id),
    name: row.name,
    rentable_area: areaFromDb(row.rentable_area),
    created_at: row.created_at,
    updated_at: row.updated_at,
    archived_at: row.archived_at,
  }
}

function blockRow(row) {
  return {
    id: Number(row.id),
    floor_id: Number(row.floor_id),
    label: row.label,
    area: areaFromDb(row.area),
    created_at: row.created_at,
    updated_at: row.updated_at,
    archived_at: row.archived_at,
  }
}

function unitRow(row) {
  return {
    id: Number(row.id),
    block_id: Number(row.block_id),
    floor_id: Number(row.floor_id),
    building_id: Number(row.building_id),
    name: row.name,
    area: areaFromDb(row.area),
    created_at: row.created_at,
    updated_at: row.updated_at,
    archived_at: row.archived_at,
    successors: row.successors ?? [],
  }
}

async function bumpRevision(sql, buildingId, expected) {
  if (expected !== undefined && expected !== null && expected !== "") {
    const revision = Number(expected)
    const [row] = await sql`
      UPDATE pm_buildings
      SET revision = revision + 1, updated_at = now()
      WHERE id = ${buildingId} AND archived_at IS NULL AND revision = ${revision}
      RETURNING revision
    `
    if (!row) {
      throw new EstateError("Данные изменились в другой вкладке. Обновите карточку и повторите действие", 409)
    }
    return Number(row.revision)
  }

  const [row] = await sql`
    UPDATE pm_buildings
    SET revision = revision + 1, updated_at = now()
    WHERE id = ${buildingId} AND archived_at IS NULL
    RETURNING revision
  `
  if (!row) throw new EstateError("Бизнес-центр не найден", 404)
  return Number(row.revision)
}

async function lockBuilding(sql, buildingId) {
  const [row] = await sql`
    SELECT * FROM pm_buildings WHERE id = ${buildingId} FOR UPDATE
  `
  if (!row || row.archived_at) throw new EstateError("Бизнес-центр не найден", 404)
  return row
}

async function lockFloor(sql, floorId) {
  const [row] = await sql`SELECT * FROM pm_floors WHERE id = ${floorId} FOR UPDATE`
  if (!row || row.archived_at) throw new EstateError("Этаж не найден", 404)
  await lockBuilding(sql, row.building_id)
  return row
}

async function lockBlock(sql, blockId) {
  const [row] = await sql`SELECT * FROM pm_blocks WHERE id = ${blockId} FOR UPDATE`
  if (!row || row.archived_at) throw new EstateError("Блок не найден", 404)
  await lockFloor(sql, row.floor_id)
  return row
}

async function sumActive(sql, query) {
  const [row] = await query
  return areaFromDb(row?.total)
}

async function buildingOfficeSum(sql, buildingId) {
  return sumActive(
    sql,
    sql`SELECT COALESCE(SUM(area), 0) AS total FROM pm_units WHERE building_id = ${buildingId} AND archived_at IS NULL`
  )
}

async function floorBlockSum(sql, floorId, exceptId = null) {
  return sumActive(
    sql,
    exceptId
      ? sql`SELECT COALESCE(SUM(area), 0) AS total FROM pm_blocks WHERE floor_id = ${floorId} AND archived_at IS NULL AND id <> ${exceptId}`
      : sql`SELECT COALESCE(SUM(area), 0) AS total FROM pm_blocks WHERE floor_id = ${floorId} AND archived_at IS NULL`
  )
}

async function floorAreaSum(sql, buildingId, exceptId = null) {
  return sumActive(
    sql,
    exceptId
      ? sql`SELECT COALESCE(SUM(rentable_area), 0) AS total FROM pm_floors WHERE building_id = ${buildingId} AND archived_at IS NULL AND id <> ${exceptId}`
      : sql`SELECT COALESCE(SUM(rentable_area), 0) AS total FROM pm_floors WHERE building_id = ${buildingId} AND archived_at IS NULL`
  )
}

async function blockOfficeSum(sql, blockId, exceptId = null) {
  return sumActive(
    sql,
    exceptId
      ? sql`SELECT COALESCE(SUM(area), 0) AS total FROM pm_units WHERE block_id = ${blockId} AND archived_at IS NULL AND id <> ${exceptId}`
      : sql`SELECT COALESCE(SUM(area), 0) AS total FROM pm_units WHERE block_id = ${blockId} AND archived_at IS NULL`
  )
}

async function assertFloorNameFree(sql, buildingId, name, exceptId = null) {
  const rows = await sql`
    SELECT id, name FROM pm_floors
    WHERE building_id = ${buildingId} AND archived_at IS NULL
  `
  if (rows.some((row) => namesEqual(row.name, name) && Number(row.id) !== exceptId)) {
    throw new EstateError("Этаж с таким названием уже есть в этом бизнес-центре")
  }
}

async function assertBlockLabelFree(sql, floorId, label, exceptId = null) {
  const rows = await sql`
    SELECT id, label FROM pm_blocks
    WHERE floor_id = ${floorId} AND archived_at IS NULL
  `
  if (rows.some((row) => namesEqual(row.label, label) && Number(row.id) !== exceptId)) {
    throw new EstateError("Блок с таким обозначением уже есть на этом этаже")
  }
}

async function assertUnitNameFree(sql, floorId, name, exceptIds = []) {
  const skip = new Set(exceptIds.map(Number))
  const rows = await sql`
    SELECT id, name FROM pm_units
    WHERE floor_id = ${floorId} AND archived_at IS NULL
  `
  if (rows.some((row) => namesEqual(row.name, name) && !skip.has(Number(row.id)))) {
    throw new EstateError("Офис с таким номером уже есть на этом этаже")
  }
}

async function recordOperation(sql, buildingId, kind, payload, sources, results) {
  const [operation] = await sql`
    INSERT INTO pm_operations (building_id, kind, payload)
    VALUES (${buildingId}, ${kind}, ${sql.json(payload)})
    RETURNING id
  `
  for (const unitId of sources) {
    await sql`
      INSERT INTO pm_operation_units (operation_id, unit_id, role)
      VALUES (${operation.id}, ${unitId}, 'source')
    `
  }
  for (const unitId of results) {
    await sql`
      INSERT INTO pm_operation_units (operation_id, unit_id, role)
      VALUES (${operation.id}, ${unitId}, 'result')
    `
  }
  return Number(operation.id)
}

export async function listBuildings() {
  return withSchema(async (sql) => {
    const rows = await sql`
      SELECT
        b.*,
        COALESCE(u.office_count, 0) AS office_count,
        COALESCE(u.office_area, 0) AS office_area
      FROM pm_buildings b
      LEFT JOIN (
        SELECT building_id, COUNT(*) AS office_count, COALESCE(SUM(area), 0) AS office_area
        FROM pm_units
        WHERE archived_at IS NULL
        GROUP BY building_id
      ) u ON u.building_id = b.id
      WHERE b.archived_at IS NULL
      ORDER BY b.name
    `

    return rows.map((row) => {
      const building = buildingRow(row)
      const allocated = areaFromDb(row.office_area)
      return {
        ...building,
        office_count: Number(row.office_count),
        allocated_area: allocated,
        remainder_area: building.rentable_area - allocated,
      }
    })
  })
}

async function loadSuccessors(sql, unitIds) {
  if (unitIds.length === 0) return new Map()

  const rows = await sql`
    SELECT src.unit_id AS source_id, u.id, u.name, u.area, u.archived_at
    FROM pm_operation_units src
    JOIN pm_operation_units dst
      ON dst.operation_id = src.operation_id AND dst.role = 'result'
    JOIN pm_units u ON u.id = dst.unit_id
    WHERE src.role = 'source' AND src.unit_id IN ${sql(unitIds)}
    ORDER BY u.id
  `

  const map = new Map()
  for (const row of rows) {
    const list = map.get(Number(row.source_id)) ?? []
    list.push({
      id: Number(row.id),
      name: row.name,
      area: areaFromDb(row.area),
      archived_at: row.archived_at,
    })
    map.set(Number(row.source_id), list)
  }
  return map
}

export async function getBuilding(id) {
  const buildingId = requireId(id, "бизнес-центр")

  return withSchema(async (sql) => {
    const [building] = await sql`SELECT * FROM pm_buildings WHERE id = ${buildingId}`
    if (!building || building.archived_at) throw new EstateError("Бизнес-центр не найден", 404)

    const floors = await sql`
      SELECT * FROM pm_floors
      WHERE building_id = ${buildingId} AND archived_at IS NULL
      ORDER BY name
    `
    const blocks = await sql`
      SELECT b.* FROM pm_blocks b
      JOIN pm_floors f ON f.id = b.floor_id
      WHERE f.building_id = ${buildingId} AND b.archived_at IS NULL AND f.archived_at IS NULL
      ORDER BY b.label
    `
    const units = await sql`
      SELECT * FROM pm_units
      WHERE building_id = ${buildingId} AND archived_at IS NULL
    `
    const archived = await sql`
      SELECT * FROM pm_units
      WHERE building_id = ${buildingId} AND archived_at IS NOT NULL
      ORDER BY archived_at DESC, id DESC
    `

    const successors = await loadSuccessors(
      sql,
      archived.map((row) => Number(row.id))
    )

    const unitsByBlock = new Map()
    for (const row of units) {
      const list = unitsByBlock.get(Number(row.block_id)) ?? []
      list.push(unitRow(row))
      unitsByBlock.set(Number(row.block_id), list)
    }
    for (const list of unitsByBlock.values()) {
      list.sort((a, b) => compareOfficeNames(a.name, b.name))
    }

    const blocksByFloor = new Map()
    for (const row of blocks) {
      const block = blockRow(row)
      const blockUnits = unitsByBlock.get(block.id) ?? []
      const allocated = blockUnits.reduce((sum, unit) => sum + unit.area, 0)
      const list = blocksByFloor.get(block.floor_id) ?? []
      list.push({
        ...block,
        units: blockUnits,
        office_count: blockUnits.length,
        allocated_area: allocated,
        remainder_area: block.area - allocated,
      })
      blocksByFloor.set(block.floor_id, list)
    }

    const floorCards = floors
      .map((row) => {
        const floor = floorRow(row)
        const floorBlocks = blocksByFloor.get(floor.id) ?? []
        const blockArea = floorBlocks.reduce((sum, block) => sum + block.area, 0)
        const allocated = floorBlocks.reduce((sum, block) => sum + block.allocated_area, 0)
        return {
          ...floor,
          blocks: floorBlocks,
          allocated_area: allocated,
          remainder_area: floor.rentable_area - allocated,
          unallocated_block_area: floor.rentable_area - blockArea,
        }
      })
      .sort((a, b) => compareOfficeNames(a.name, b.name))

    const allocated = units.reduce((sum, row) => sum + areaFromDb(row.area), 0)
    const mapped = buildingRow(building)

    return {
      ...mapped,
      office_count: units.length,
      allocated_area: allocated,
      remainder_area: mapped.rentable_area - allocated,
      floors: floorCards,
      archived_units: archived.map((row) =>
        unitRow({ ...row, successors: successors.get(Number(row.id)) ?? [] })
      ),
    }
  })
}

export async function createBuilding(input) {
  const name = requireText(input.name, "название")
  const address = requireText(input.address, "адрес", 240)
  const total = requireArea(input.total_area, "общую площадь")
  const rentable = requireArea(input.rentable_area, "сдаваемую площадь")
  if (rentable > total) throw new EstateError("Сдаваемая площадь не может превышать общую")

  const catalog = optionalCatalog(input.catalog_key)
  const photo = optionalPhoto(input.photo_url)

  return withSchema(async (sql) => {
    try {
      const [row] = await sql`
        INSERT INTO pm_buildings (catalog_key, name, address, total_area, rentable_area, photo_url)
        VALUES (${catalog}, ${name}, ${address}, ${areaToDb(total)}, ${areaToDb(rentable)}, ${photo})
        RETURNING *
      `
      return getBuilding(row.id)
    } catch (error) {
      throwUnique(error, "Этот объект каталога уже связан с другим бизнес-центром")
    }
  })
}

export async function updateBuilding(input) {
  const id = requireId(input.id, "бизнес-центр")
  const name = requireText(input.name, "название")
  const address = requireText(input.address, "адрес", 240)
  const total = requireArea(input.total_area, "общую площадь")
  const rentable = requireArea(input.rentable_area, "сдаваемую площадь")
  if (rentable > total) throw new EstateError("Сдаваемая площадь не может превышать общую")

  const catalog = optionalCatalog(input.catalog_key)
  const photo = optionalPhoto(input.photo_url)

  await withSchema(async (sql) => {
    await sql.begin(async (tx) => {
      await lockBuilding(tx, id)
      const offices = await buildingOfficeSum(tx, id)
      if (rentable < offices) {
        throw new EstateError("Сдаваемая площадь не может быть меньше суммы площадей офисов")
      }
      const floors = await floorAreaSum(tx, id)
      if (rentable < floors) {
        throw new EstateError("Сдаваемая площадь не может быть меньше суммы площадей этажей")
      }

      try {
        await tx`
          UPDATE pm_buildings
          SET catalog_key = ${catalog},
              name = ${name},
              address = ${address},
              total_area = ${areaToDb(total)},
              rentable_area = ${areaToDb(rentable)},
              photo_url = ${photo},
              updated_at = now()
          WHERE id = ${id}
        `
      } catch (error) {
        throwUnique(error, "Этот объект каталога уже связан с другим бизнес-центром")
      }

      await bumpRevision(tx, id, input.revision)
    })
  })

  return getBuilding(id)
}

export async function archiveBuilding(input) {
  const id = requireId(input.id, "бизнес-центр")

  await withSchema(async (sql) => {
    await sql.begin(async (tx) => {
      await lockBuilding(tx, id)
      const [child] = await tx`
        SELECT id FROM pm_floors WHERE building_id = ${id} AND archived_at IS NULL LIMIT 1
      `
      if (child) throw new EstateError("Сначала архивируйте все этажи бизнес-центра")

      await tx`
        UPDATE pm_buildings
        SET archived_at = now(), catalog_key = NULL, updated_at = now()
        WHERE id = ${id}
      `
    })
  })

  return { ok: true }
}

export async function createFloor(input) {
  const buildingId = requireId(input.building_id, "бизнес-центр")
  const name = requireText(input.name, "номер или название этажа")
  const area = requireArea(input.rentable_area, "сдаваемую площадь этажа")

  await withSchema(async (sql) => {
    await sql.begin(async (tx) => {
      const building = await lockBuilding(tx, buildingId)
      await assertFloorNameFree(tx, buildingId, name)
      const used = await floorAreaSum(tx, buildingId)
      if (used + area > areaFromDb(building.rentable_area)) {
        throw new EstateError("Сумма площадей этажей не может превышать сдаваемую площадь бизнес-центра")
      }

      try {
        await tx`
          INSERT INTO pm_floors (building_id, name, rentable_area)
          VALUES (${buildingId}, ${name}, ${areaToDb(area)})
        `
      } catch (error) {
        throwUnique(error, "Этаж с таким названием уже есть в этом бизнес-центре")
      }

      await bumpRevision(tx, buildingId, input.revision)
    })
  })

  return getBuilding(buildingId)
}

export async function updateFloor(input) {
  const id = requireId(input.id, "этаж")
  const name = requireText(input.name, "номер или название этажа")
  const area = requireArea(input.rentable_area, "сдаваемую площадь этажа")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const floor = await lockFloor(tx, id)
      const building = await lockBuilding(tx, floor.building_id)
      await assertFloorNameFree(tx, floor.building_id, name, id)

      const blocks = await floorBlockSum(tx, id)
      if (area < blocks) throw new EstateError("Площадь этажа не может быть меньше суммы площадей блоков")

      const others = await floorAreaSum(tx, floor.building_id, id)
      if (others + area > areaFromDb(building.rentable_area)) {
        throw new EstateError("Сумма площадей этажей не может превышать сдаваемую площадь бизнес-центра")
      }

      await tx`
        UPDATE pm_floors
        SET name = ${name}, rentable_area = ${areaToDb(area)}, updated_at = now()
        WHERE id = ${id}
      `
      await bumpRevision(tx, floor.building_id, input.revision)
      return Number(floor.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function archiveFloor(input) {
  const id = requireId(input.id, "этаж")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const floor = await lockFloor(tx, id)
      const [child] = await tx`
        SELECT id FROM pm_blocks WHERE floor_id = ${id} AND archived_at IS NULL LIMIT 1
      `
      if (child) throw new EstateError("Сначала архивируйте все блоки этажа")

      await tx`UPDATE pm_floors SET archived_at = now(), updated_at = now() WHERE id = ${id}`
      await bumpRevision(tx, floor.building_id, input.revision)
      return Number(floor.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function createBlock(input) {
  const floorId = requireId(input.floor_id, "этаж")
  const label = requireText(input.label, "обозначение блока")
  const area = requireArea(input.area, "площадь блока")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const floor = await lockFloor(tx, floorId)
      await assertBlockLabelFree(tx, floorId, label)
      const used = await floorBlockSum(tx, floorId)
      if (used + area > areaFromDb(floor.rentable_area)) {
        throw new EstateError("Сумма площадей блоков не может превышать площадь этажа")
      }

      try {
        await tx`
          INSERT INTO pm_blocks (floor_id, label, area)
          VALUES (${floorId}, ${label}, ${areaToDb(area)})
        `
      } catch (error) {
        throwUnique(error, "Блок с таким обозначением уже есть на этом этаже")
      }

      await bumpRevision(tx, floor.building_id, input.revision)
      return Number(floor.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function updateBlock(input) {
  const id = requireId(input.id, "блок")
  const label = requireText(input.label, "обозначение блока")
  const area = requireArea(input.area, "площадь блока")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const block = await lockBlock(tx, id)
      const floor = await lockFloor(tx, block.floor_id)
      await assertBlockLabelFree(tx, block.floor_id, label, id)

      const offices = await blockOfficeSum(tx, id)
      if (area < offices) throw new EstateError("Площадь блока не может быть меньше суммы площадей офисов")

      const others = await floorBlockSum(tx, block.floor_id, id)
      if (others + area > areaFromDb(floor.rentable_area)) {
        throw new EstateError("Сумма площадей блоков не может превышать площадь этажа")
      }

      await tx`
        UPDATE pm_blocks
        SET label = ${label}, area = ${areaToDb(area)}, updated_at = now()
        WHERE id = ${id}
      `
      await bumpRevision(tx, floor.building_id, input.revision)
      return Number(floor.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function archiveBlock(input) {
  const id = requireId(input.id, "блок")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const block = await lockBlock(tx, id)
      const floor = await lockFloor(tx, block.floor_id)
      const [child] = await tx`
        SELECT id FROM pm_units WHERE block_id = ${id} AND archived_at IS NULL LIMIT 1
      `
      if (child) throw new EstateError("Сначала архивируйте все офисы блока")

      await tx`UPDATE pm_blocks SET archived_at = now(), updated_at = now() WHERE id = ${id}`
      await bumpRevision(tx, floor.building_id, input.revision)
      return Number(floor.building_id)
    })
  })

  return getBuilding(buildingId)
}

function readUnitDrafts(input, remainder) {
  if (input.whole_block) {
    return [{ name: requireText(input.name, "номер или название офиса"), area: remainder }]
  }

  const rows = Array.isArray(input.units) ? input.units : [{ name: input.name, area: input.area }]
  if (rows.length === 0) throw new EstateError("Добавьте хотя бы один офис")

  return rows.map((row, index) => ({
    name: requireText(row?.name, `номер офиса в строке ${index + 1}`),
    area: requireArea(row?.area, `площадь офиса в строке ${index + 1}`),
  }))
}

export async function createUnits(input) {
  const blockId = requireId(input.block_id, "блок")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const block = await lockBlock(tx, blockId)
      const floor = await lockFloor(tx, block.floor_id)
      const allocated = await blockOfficeSum(tx, blockId)
      const remainder = areaFromDb(block.area) - allocated

      if (remainder <= 0) {
        throw new EstateError(
          "Остаток площади равен нулю. Сначала разделите существующий офис или увеличьте площадь блока. Если данные менялись в другой вкладке, обновите карточку",
          409
        )
      }

      const drafts = readUnitDrafts(input, remainder)
      if (input.whole_block && allocated > 0) {
        throw new EstateError("Целый блок можно сдать одним офисом только пока в нём нет помещений")
      }
      if (input.whole_block && remainder !== areaFromDb(block.area)) {
        throw new EstateError("Целый блок можно сдать одним офисом только пока в нём нет помещений")
      }

      const names = new Set()
      let total = 0
      for (const draft of drafts) {
        const key = draft.name.toLocaleLowerCase("ru")
        if (names.has(key)) throw new EstateError("В одной форме номера офисов не должны повторяться")
        names.add(key)
        await assertUnitNameFree(tx, floor.id, draft.name)
        total += draft.area
      }

      if (total > remainder) {
        throw new EstateError(
          "Остаток площади уже изменился. Обновите данные и повторите действие",
          409
        )
      }

      const created = []
      try {
        for (const draft of drafts) {
          const [row] = await tx`
            INSERT INTO pm_units (block_id, floor_id, building_id, name, area)
            VALUES (${blockId}, ${floor.id}, ${floor.building_id}, ${draft.name}, ${areaToDb(draft.area)})
            RETURNING id
          `
          created.push(Number(row.id))
        }
      } catch (error) {
        throwUnique(error, "Офис с таким номером уже есть на этом этаже")
      }

      await recordOperation(
        tx,
        floor.building_id,
        "create",
        { block_id: blockId, units: drafts.map((draft) => ({ name: draft.name, area: draft.area })) },
        [],
        created
      )
      await bumpRevision(tx, floor.building_id, input.revision)
      return Number(floor.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function updateUnit(input) {
  const id = requireId(input.id, "офис")
  const name = requireText(input.name, "номер или название офиса")
  const area = requireArea(input.area, "площадь офиса")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const [peek] = await tx`SELECT * FROM pm_units WHERE id = ${id}`
      if (!peek || peek.archived_at) throw new EstateError("Офис не найден", 404)
      const block = await lockBlock(tx, peek.block_id)
      const [unit] = await tx`SELECT * FROM pm_units WHERE id = ${id} FOR UPDATE`
      if (!unit || unit.archived_at) throw new EstateError("Офис не найден", 404)

      await assertUnitNameFree(tx, unit.floor_id, name, [id])
      const others = await blockOfficeSum(tx, unit.block_id, id)
      if (others + area > areaFromDb(block.area)) {
        throw new EstateError("Сумма площадей офисов не может превышать площадь блока")
      }

      try {
        await tx`
          UPDATE pm_units
          SET name = ${name}, area = ${areaToDb(area)}, updated_at = now()
          WHERE id = ${id}
        `
      } catch (error) {
        throwUnique(error, "Офис с таким номером уже есть на этом этаже")
      }

      await recordOperation(
        tx,
        unit.building_id,
        "update",
        {
          before: { name: unit.name, area: areaFromDb(unit.area) },
          after: { name, area },
        },
        [id],
        [id]
      )
      await bumpRevision(tx, unit.building_id, input.revision)
      return Number(unit.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function archiveUnit(input) {
  const id = requireId(input.id, "офис")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const [peek] = await tx`SELECT * FROM pm_units WHERE id = ${id}`
      if (!peek || peek.archived_at) throw new EstateError("Офис не найден", 404)
      await lockBlock(tx, peek.block_id)
      const [unit] = await tx`SELECT * FROM pm_units WHERE id = ${id} FOR UPDATE`
      if (!unit || unit.archived_at) throw new EstateError("Офис не найден", 404)

      await tx`UPDATE pm_units SET archived_at = now(), updated_at = now() WHERE id = ${id}`
      await recordOperation(
        tx,
        unit.building_id,
        "archive",
        { name: unit.name, area: areaFromDb(unit.area) },
        [id],
        []
      )
      await bumpRevision(tx, unit.building_id, input.revision)
      return Number(unit.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function splitUnit(input) {
  const id = requireId(input.id, "офис")
  const drafts = Array.isArray(input.units) ? input.units : []
  if (drafts.length < 2) throw new EstateError("Для разделения укажите минимум два новых офиса")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const [peek] = await tx`SELECT * FROM pm_units WHERE id = ${id}`
      if (!peek || peek.archived_at) throw new EstateError("Офис не найден", 404)
      await lockBlock(tx, peek.block_id)
      const [unit] = await tx`SELECT * FROM pm_units WHERE id = ${id} FOR UPDATE`
      if (!unit || unit.archived_at) throw new EstateError("Офис не найден", 404)

      const original = areaFromDb(unit.area)
      const prepared = drafts.map((row, index) => ({
        name: requireText(row?.name, `номер офиса в строке ${index + 1}`),
        area: requireArea(row?.area, `площадь офиса в строке ${index + 1}`),
      }))

      const names = new Set()
      let total = 0
      for (const draft of prepared) {
        const key = draft.name.toLocaleLowerCase("ru")
        if (names.has(key)) throw new EstateError("Номера новых офисов не должны повторяться")
        names.add(key)
        await assertUnitNameFree(tx, unit.floor_id, draft.name, [id])
        total += draft.area
      }

      if (total !== original) {
        throw new EstateError("Сумма площадей новых офисов должна совпадать с площадью исходного офиса")
      }

      await tx`UPDATE pm_units SET archived_at = now(), updated_at = now() WHERE id = ${id}`

      const created = []
      try {
        for (const draft of prepared) {
          const [row] = await tx`
            INSERT INTO pm_units (block_id, floor_id, building_id, name, area)
            VALUES (${unit.block_id}, ${unit.floor_id}, ${unit.building_id}, ${draft.name}, ${areaToDb(draft.area)})
            RETURNING id
          `
          created.push(Number(row.id))
        }
      } catch (error) {
        throwUnique(error, "Офис с таким номером уже есть на этом этаже")
      }

      await recordOperation(
        tx,
        unit.building_id,
        "split",
        {
          source: { id, name: unit.name, area: original },
          result: prepared,
        },
        [id],
        created
      )
      await bumpRevision(tx, unit.building_id, input.revision)
      return Number(unit.building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function mergeUnits(input) {
  const ids = Array.isArray(input.ids) ? [...new Set(input.ids.map(Number))] : []
  if (ids.length < 2 || ids.some((id) => !Number.isInteger(id) || id <= 0)) {
    throw new EstateError("Для объединения выберите минимум два офиса")
  }
  const name = requireText(input.name, "номер или название нового офиса")

  const buildingId = await withSchema(async (sql) => {
    return sql.begin(async (tx) => {
      const peeked = await tx`SELECT * FROM pm_units WHERE id IN ${tx(ids)}`
      if (peeked.length !== ids.length || peeked.some((unit) => unit.archived_at)) {
        throw new EstateError("Можно объединить только активные офисы")
      }

      const blockIds = new Set(peeked.map((unit) => Number(unit.block_id)))
      if (blockIds.size !== 1) throw new EstateError("Объединять можно только офисы одного блока")

      const blockId = Number(peeked[0].block_id)
      await lockBlock(tx, blockId)

      const units = await tx`
        SELECT * FROM pm_units WHERE id IN ${tx(ids)} FOR UPDATE
      `
      if (units.length !== ids.length || units.some((unit) => unit.archived_at)) {
        throw new EstateError("Можно объединить только активные офисы")
      }
      await assertUnitNameFree(
        tx,
        units[0].floor_id,
        name,
        units.map((unit) => Number(unit.id))
      )

      const total = units.reduce((sum, unit) => sum + areaFromDb(unit.area), 0)
      await tx`
        UPDATE pm_units SET archived_at = now(), updated_at = now()
        WHERE id IN ${tx(ids)}
      `

      let created
      try {
        const [row] = await tx`
          INSERT INTO pm_units (block_id, floor_id, building_id, name, area)
          VALUES (${blockId}, ${units[0].floor_id}, ${units[0].building_id}, ${name}, ${areaToDb(total)})
          RETURNING id
        `
        created = Number(row.id)
      } catch (error) {
        throwUnique(error, "Офис с таким номером уже есть на этом этаже")
      }

      await recordOperation(
        tx,
        units[0].building_id,
        "merge",
        {
          sources: units.map((unit) => ({ id: Number(unit.id), name: unit.name, area: areaFromDb(unit.area) })),
          result: { name, area: total },
        },
        ids,
        [created]
      )
      await bumpRevision(tx, units[0].building_id, input.revision)
      return Number(units[0].building_id)
    })
  })

  return getBuilding(buildingId)
}

export async function getFloor(id) {
  const floorId = requireId(id, "этаж")
  return withSchema(async (sql) => {
    const [floor] = await sql`SELECT * FROM pm_floors WHERE id = ${floorId} AND archived_at IS NULL`
    if (!floor) throw new EstateError("Этаж не найден", 404)
    const building = await getBuilding(floor.building_id)
    const card = building.floors.find((item) => item.id === floorId)
    if (!card) throw new EstateError("Этаж не найден", 404)
    return card
  })
}

export async function listFloors(buildingId) {
  const building = await getBuilding(buildingId)
  return building.floors.map(({ blocks, ...floor }) => floor)
}

export async function getBlock(id) {
  const blockId = requireId(id, "блок")
  return withSchema(async (sql) => {
    const [block] = await sql`SELECT * FROM pm_blocks WHERE id = ${blockId} AND archived_at IS NULL`
    if (!block) throw new EstateError("Блок не найден", 404)
    const [floor] = await sql`SELECT building_id FROM pm_floors WHERE id = ${block.floor_id}`
    const building = await getBuilding(floor.building_id)
    for (const item of building.floors) {
      const found = item.blocks.find((entry) => entry.id === blockId)
      if (found) return found
    }
    throw new EstateError("Блок не найден", 404)
  })
}

export async function listBlocks(floorId) {
  const floor = await getFloor(floorId)
  return floor.blocks.map(({ units, ...block }) => block)
}

export async function getUnit(id) {
  const unitId = requireId(id, "офис")
  return withSchema(async (sql) => {
    const [unit] = await sql`SELECT * FROM pm_units WHERE id = ${unitId}`
    if (!unit) throw new EstateError("Офис не найден", 404)
    if (!unit.archived_at) return unitRow(unit)
    const successors = await loadSuccessors(sql, [unitId])
    return unitRow({ ...unit, successors: successors.get(unitId) ?? [] })
  })
}

export async function listUnits(query) {
  return withSchema(async (sql) => {
    const archived = String(query.archived ?? "") === "1"
    const blockId = query.block_id ? requireId(query.block_id, "блок") : null
    const buildingId = query.building_id ? requireId(query.building_id, "бизнес-центр") : null

    const rows = archived
      ? await sql`
          SELECT * FROM pm_units
          WHERE archived_at IS NOT NULL
            AND (${blockId}::bigint IS NULL OR block_id = ${blockId})
            AND (${buildingId}::bigint IS NULL OR building_id = ${buildingId})
        `
      : await sql`
          SELECT * FROM pm_units
          WHERE archived_at IS NULL
            AND (${blockId}::bigint IS NULL OR block_id = ${blockId})
            AND (${buildingId}::bigint IS NULL OR building_id = ${buildingId})
        `
    return rows.map(unitRow).sort((a, b) => compareOfficeNames(a.name, b.name))
  })
}

/**
 * Повтор той же отправки не выполняет операцию второй раз.
 * Ключ приходит с клиента на каждое сохранение формы.
 */
export async function withIdempotency(key, work) {
  const token = trimmed(key).slice(0, 80)
  if (!token) return work()

  await ensureSchema()
  const sql = db()

  try {
    await sql`INSERT INTO pm_idempotency (key) VALUES (${token})`
  } catch (error) {
    if (!isUniqueViolation(error)) throw error
    const [existing] = await sql`SELECT status, response FROM pm_idempotency WHERE key = ${token}`
    if (existing?.status === "done" && existing.response) return existing.response
    throw new EstateError("Эта операция уже выполняется. Подождите и обновите данные", 409)
  }

  try {
    const result = await work()
    await sql`
      UPDATE pm_idempotency
      SET status = 'done', response = ${sql.json(result)}
      WHERE key = ${token}
    `
    return result
  } catch (error) {
    await sql`DELETE FROM pm_idempotency WHERE key = ${token}`
    throw error
  }
}
