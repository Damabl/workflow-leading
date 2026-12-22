/**
 * Приёмочные сценарии этапа 1 управления арендой.
 * Запуск: DATABASE_URL=... CRM_PASSWORD=... node scripts/estate-acceptance.mjs
 */

const base = process.env.CRM_BASE_URL || "http://127.0.0.1:5173"
const password = process.env.CRM_PASSWORD || "crm-test"

const results = []

function record(name, ok, detail = "") {
  results.push({ name, ok, detail })
  console.log(`${ok ? "OK" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`)
}

async function request(path, { method = "GET", body, cookie } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { raw: text }
  }
  return { status: response.status, data, cookie: response.headers.get("set-cookie") }
}

function key() {
  return crypto.randomUUID()
}

async function main() {
  const guest = await request("/api/crm/buildings")
  record("Без входа API бизнес-центров недоступен", guest.status === 401, `status ${guest.status}`)

  const login = await request("/api/crm/session", { method: "POST", body: { password } })
  const cookie = login.cookie?.split(";")[0]
  record("Вход по паролю CRM", login.status === 200 && Boolean(cookie), `status ${login.status}`)
  if (!cookie) throw new Error("Нет сессии")

  const lead = await request("/api/crm/leads", {
    method: "POST",
    cookie,
    body: { name: "Тест приёмки аренды", phone: "+77010000000" },
  })
  record("Ручная заявка создаётся как раньше", lead.status === 201, `status ${lead.status}`)

  const created = await request("/api/crm/buildings", {
    method: "POST",
    cookie,
    body: {
      name: "Тестовый БЦ приёмки",
      address: "Алматы, тестовый адрес",
      total_area: "2500",
      rentable_area: "2000",
      idempotency_key: key(),
    },
  })
  const building = created.data?.building
  record("Создание тестового БЦ", created.status === 200 && building?.id, created.data?.error)

  const floor = await request("/api/crm/floors", {
    method: "POST",
    cookie,
    body: {
      building_id: building.id,
      name: "5",
      rentable_area: "2000",
      revision: building.revision,
      idempotency_key: key(),
    },
  })
  const floorId = floor.data?.building?.floors?.[0]?.id
  record("Создание этажа", floor.status === 200 && floorId, floor.data?.error)

  const block = await request("/api/crm/blocks", {
    method: "POST",
    cookie,
    body: {
      floor_id: floorId,
      label: "А",
      area: "2000",
      revision: floor.data.building.revision,
      idempotency_key: key(),
    },
  })
  const blockId = block.data?.building?.floors?.[0]?.blocks?.[0]?.id
  record("Создание блока 2 000 м²", block.status === 200 && blockId, block.data?.error)

  const whole = await request("/api/crm/units", {
    method: "POST",
    cookie,
    body: {
      block_id: blockId,
      whole_block: true,
      name: "500",
      revision: block.data.building.revision,
      idempotency_key: key(),
    },
  })
  const wholeBlock = whole.data?.building?.floors?.[0]?.blocks?.[0]
  record(
    "Целый блок: один офис, остаток 0",
    whole.status === 200 && wholeBlock?.office_count === 1 && wholeBlock?.remainder_area === 0,
    whole.data?.error
  )

  const split = await request("/api/crm/units", {
    method: "POST",
    cookie,
    body: {
      action: "split",
      id: wholeBlock.units[0].id,
      revision: whole.data.building.revision,
      units: [
        { name: "501", area: "500" },
        { name: "502", area: "400" },
        { name: "503", area: "350" },
        { name: "504", area: "450" },
        { name: "505", area: "300" },
      ],
      idempotency_key: key(),
    },
  })
  const five = split.data?.building?.floors?.[0]?.blocks?.[0]
  record(
    "Пять офисов 501–505, сумма 2 000 м²",
    split.status === 200 && five?.office_count === 5 && five?.allocated_area === 200000,
    split.data?.error
  )

  const again = await request(`/api/crm/buildings?id=${building.id}`, { cookie })
  record(
    "После повторного чтения итог 2 000 м²",
    again.data?.building?.allocated_area === 200000 && again.data?.building?.office_count === 5
  )

  const offices = Object.fromEntries(five.units.map((unit) => [unit.name, unit]))
  const merged = await request("/api/crm/units", {
    method: "POST",
    cookie,
    body: {
      action: "merge",
      ids: [offices["504"].id, offices["505"].id],
      name: "506",
      revision: split.data.building.revision,
      idempotency_key: key(),
    },
  })
  const afterMerge = merged.data?.building?.floors?.[0]?.blocks?.[0]
  const archived = merged.data?.building?.archived_units ?? []
  const linked = archived.filter((unit) => unit.name === "504" || unit.name === "505")
  record(
    "Объединение 504 и 505 в 506 на 750 м²",
    merged.status === 200 &&
      afterMerge?.office_count === 4 &&
      afterMerge.units.some((unit) => unit.name === "506" && unit.area === 75000) &&
      linked.every((unit) => unit.successors.some((item) => item.name === "506")),
    merged.data?.error
  )

  const shrink = await request("/api/crm/buildings", {
    method: "PATCH",
    cookie,
    body: {
      id: building.id,
      name: building.name,
      address: building.address,
      total_area: "2500",
      rentable_area: "1900",
      revision: merged.data.building.revision,
      idempotency_key: key(),
    },
  })
  const afterShrink = await request(`/api/crm/buildings?id=${building.id}`, { cookie })
  record(
    "Уменьшение сдаваемой площади до 1 900 отклонено",
    shrink.status === 400 && afterShrink.data?.building?.rentable_area === 200000,
    shrink.data?.error
  )

  const duplicate = await request("/api/crm/units", {
    method: "PATCH",
    cookie,
    body: {
      id: offices["502"].id,
      name: "501",
      area: "400",
      revision: afterShrink.data.building.revision,
      idempotency_key: key(),
    },
  })
  const zero = await request("/api/crm/units", {
    method: "PATCH",
    cookie,
    body: { id: offices["501"].id, name: "501", area: "0", revision: afterShrink.data.building.revision, idempotency_key: key() },
  })
  const overflow = await request("/api/crm/units", {
    method: "PATCH",
    cookie,
    body: {
      id: offices["501"].id,
      name: "501",
      area: "500,01",
      revision: afterShrink.data.building.revision,
      idempotency_key: key(),
    },
  })
  const incomplete = await request("/api/crm/units", {
    method: "POST",
    cookie,
    body: {
      action: "split",
      id: offices["501"].id,
      revision: afterShrink.data.building.revision,
      units: [
        { name: "511", area: "200" },
        { name: "512", area: "200" },
      ],
      idempotency_key: key(),
    },
  })
  record(
    "Ограничения: дубликат, ноль, +0,01, неполное разделение",
    duplicate.status === 400 && zero.status === 400 && overflow.status === 400 && incomplete.status === 400,
    [duplicate.data?.error, zero.data?.error, overflow.data?.error, incomplete.data?.error].join(" | ")
  )

  const office506 = afterMerge.units.find((unit) => unit.name === "506")
  const archived506 = await request("/api/crm/units", {
    method: "POST",
    cookie,
    body: {
      action: "archive",
      id: office506.id,
      revision: afterShrink.data.building.revision,
      idempotency_key: key(),
    },
  })
  const remainder = archived506.data?.building?.floors?.[0]?.blocks?.[0]?.remainder_area
  record("Архив 506 возвращает остаток 750 м²", archived506.status === 200 && remainder === 75000, archived506.data?.error)

  const revision = archived506.data.building.revision
  const [first, second] = await Promise.all([
    request("/api/crm/units", {
      method: "POST",
      cookie,
      body: { block_id: blockId, name: "507", area: "750", revision, idempotency_key: key() },
    }),
    request("/api/crm/units", {
      method: "POST",
      cookie,
      body: { block_id: blockId, name: "508", area: "750", revision, idempotency_key: key() },
    }),
  ])
  const statuses = [first.status, second.status].sort()
  record(
    "Две вкладки: один успех и один конфликт",
    statuses[0] === 200 && (statuses[1] === 409 || statuses[1] === 400),
    `${first.status}/${second.status} ${first.data?.error || ""} ${second.data?.error || ""}`
  )

  const failed = results.filter((item) => !item.ok)
  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
