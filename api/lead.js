/**
 * Приём заявок с сайта TMK WorkFlow и отправка их на почту (раздел 9.4 ТЗ).
 *
 * Переменные окружения (Vercel → Project Settings → Environment Variables):
 *   RESEND_API_KEY   — обязательный, ключ API resend.com
 *   LEAD_TO_EMAIL    — куда слать заявки (по умолчанию yerlepessov.t@tmk-limited.com)
 *   LEAD_FROM_EMAIL  — отправитель на подтверждённом в Resend домене
 *
 * Дублирование заявок в реестр обращений (ТЗ Bankai.Agency от 04.09.2026):
 *   LEADS_REGISTRY_URL   — адрес приёмника (Google Apps Script)
 *   LEADS_REGISTRY_TOKEN — общий секрет приёмника
 * Оба намеренно вынесены в окружение и не хранятся в коде: репозиторий публичный,
 * а токен — единственная защита открытого адреса от посторонних записей.
 * Если переменные не заданы, заявка просто уходит на почту, как раньше.
 *
 * Третий параллельный канал — CRM (раздел 15 ТЗ «CRM для сайта TMK WorkFlow»):
 *   DATABASE_URL — база CRM. Без неё заявка идёт только на почту и в реестр.
 * Ни один из трёх каналов не заменяет другие и не может отменить отправку формы.
 */

import { createSiteLead } from "./_lib/leads.js"
import { isDatabaseConfigured } from "./_lib/db.js"
import { AD_PARAMS, officeFormatFromSource } from "../shared/crm.js"

/* Читаем окружение в момент запроса, а не при загрузке модуля:
   иначе значение фиксируется раньше, чем окружение успевает настроиться. */
const toEmail = () => process.env.LEAD_TO_EMAIL || "yerlepessov.t@tmk-limited.com"
const fromEmail = () => process.env.LEAD_FROM_EMAIL || "TMK WorkFlow <noreply@tmk-workflow.kz>"
const registryUrl = () => process.env.LEADS_REGISTRY_URL || ""
const registryToken = () => process.env.LEADS_REGISTRY_TOKEN || ""

const PROPERTIES = ["Time Square", "Venus", "Koktem Grand", "Помогите подобрать"]
const AREAS_BY_PROPERTY = {
  "Time Square": ["900 м²", "400 м²"],
  Venus: ["70 м²", "96 м²"],
  "Koktem Grand": ["400 м²", "600 м²", "800 м²", "1 250 м²"],
}
const PHONE_PATTERN = /^\+7\d{10}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/
/* Зеркало MIN_FILL_MS в src/lib/leadForm.ts — менять значения вместе */
const MIN_FILL_MS = 3000

/* Простое ограничение частоты по IP. В serverless живёт в пределах тёплого инстанса. */
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 5
const hits = new Map()

function isRateLimited(ip) {
  const now = Date.now()
  const record = hits.get(ip)

  if (!record || now - record.start > RATE_LIMIT_WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 })
    return false
  }

  record.count += 1
  return record.count > RATE_LIMIT_MAX
}

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const clean = (value, maxLength = 500) => String(value ?? "").trim().slice(0, maxLength)

/** Пустые поля в реестр не отправляем — по ТЗ все они, кроме токена, необязательные. */
const withoutEmpty = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value))

function pickAdParams(body) {
  const params = {}
  for (const key of AD_PARAMS) {
    const value = clean(body[key], 300)
    if (value) params[key] = value
  }
  return params
}

const leadRows = (lead) => [
  ["Объект", lead.property],
  ["Выбранная площадь", lead.area || "—"],
  ["Имя", lead.name],
  ["Компания", lead.company || "—"],
  ["Телефон", lead.phone],
  ["Email", lead.email || "—"],
  ["Комментарий", lead.comment || "—"],
  ["Страница", lead.page || "—"],
  ["Источник формы", lead.sourceLabel || lead.source || "—"],
]

const commentWithArea = (lead) =>
  [lead.area ? `Выбранная площадь: ${lead.area}` : "", lead.comment].filter(Boolean).join("\n")

const receivedAt = () =>
  new Date().toLocaleString("ru-RU", { timeZone: "Asia/Almaty" })

/** Текстовая версия письма: без неё почтовые фильтры занижают HTML-only письма */
function buildEmailText(lead) {
  return [
    `Заявка с сайта tmk-workflow.kz`,
    "",
    ...leadRows(lead).map(([label, value]) => `${label}: ${value}`),
    "",
    `Получено: ${receivedAt()} (Алматы)`,
  ].join("\n")
}

function buildEmailHtml(lead) {
  const rows = leadRows(lead)

  const cells = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 16px;border-bottom:1px solid #E3F1FB;color:#587487;font-size:13px;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 16px;border-bottom:1px solid #E3F1FB;color:#0E3552;font-size:15px;font-weight:600;">${escapeHtml(value).replace(/\n/g, "<br>")}</td>
        </tr>`
    )
    .join("")

  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Заявка с сайта tmk-workflow.kz</title>
  </head>
  <body style="margin:0;padding:24px;background:#F3F9FE;font-family:Inter,Arial,sans-serif;">
    <table role="presentation" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border-collapse:collapse;width:100%;">
      <tr>
        <td style="padding:24px;background:#0E3552;color:#ffffff;">
          <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#93CBEE;">Заявка с сайта tmk-workflow.kz</div>
          <div style="margin-top:8px;font-size:22px;font-weight:700;">${escapeHtml(lead.property)}</div>
        </td>
      </tr>
      <tr><td><table role="presentation" style="width:100%;border-collapse:collapse;">${cells}</table></td></tr>
      <tr>
        <td style="padding:16px 24px;color:#8AA0B2;font-size:12px;">
          Получено: ${escapeHtml(receivedAt())} (Алматы)
        </td>
      </tr>
    </table>
  </body>
</html>`
}

/** Письмо менеджеру. Возвращает признак успеха, ошибки логирует сама. */
async function sendEmail(lead, apiKey) {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail(),
        to: [toEmail()],
        reply_to: lead.email || undefined,
        subject: `Заявка с сайта — ${lead.property} — ${lead.name}`,
        text: buildEmailText(lead),
        html: buildEmailHtml(lead),
        /* Уникальный идентификатор не даёт Gmail схлопывать похожие заявки в одну */
        headers: { "X-Entity-Ref-ID": crypto.randomUUID() },
      }),
    })

    if (!response.ok) {
      const details = await response.text()
      console.error("Resend вернул ошибку", response.status, details)
      return false
    }

    return true
  } catch (error) {
    console.error("Ошибка отправки заявки", error)
    return false
  }
}

/**
 * Дублирует заявку в реестр обращений. Никогда не бросает исключение:
 * недоступный реестр не должен влиять ни на письмо, ни на то, что видит человек.
 */
async function sendToRegistry(lead, adParams) {
  const url = registryUrl()
  const token = registryToken()

  if (!url || !token) {
    console.warn("LEADS_REGISTRY_URL или LEADS_REGISTRY_TOKEN не заданы — заявка в реестр не ушла")
    return
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      /* Кодировку указываем явно, иначе кириллица придёт в реестр нечитаемой */
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        token,
        ...withoutEmpty({
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          company: lead.company,
          property: lead.property,
          comment: commentWithArea(lead),
          ...adParams,
        }),
      }),
    })

    /* Apps Script отвечает редиректом на googleusercontent — fetch проходит по нему сам */
    const data = await response.json().catch(() => null)

    if (!response.ok || data?.ok === false) {
      console.error("Реестр не принял заявку", response.status, data?.error ?? "")
    }
  } catch (error) {
    console.error("Не удалось отправить заявку в реестр", error)
  }
}

/**
 * Создаёт лид в CRM (раздел 15 ТЗ). Как и реестр, никогда не бросает исключение:
 * недоступная база не должна мешать заявке уйти на почту.
 */
async function saveToCrm(lead, adParams) {
  if (!isDatabaseConfigured()) {
    console.warn("DATABASE_URL не задан — лид в CRM не создан")
    return
  }

  try {
    await createSiteLead(
      {
        ...lead,
        comment: commentWithArea(lead),
        officeFormat: officeFormatFromSource(lead.source),
      },
      adParams
    )
  } catch (error) {
    console.error("Не удалось создать лид в CRM", error)
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).json({ error: "Метод не поддерживается" })
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body
  if (!body) return res.status(400).json({ error: "Некорректный запрос" })

  /* Honeypot и слишком быстрая отправка — молча подтверждаем, чтобы не подсказывать боту */
  if (clean(body.website, 100)) return res.status(200).json({ ok: true })
  if (Number(body.elapsedMs) < MIN_FILL_MS) return res.status(200).json({ ok: true })

  const ip =
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "unknown"

  if (isRateLimited(ip)) {
    return res.status(429).json({ error: "Слишком много заявок подряд. Попробуйте через минуту" })
  }

  const lead = {
    name: clean(body.name, 120),
    company: clean(body.company, 160),
    phone: clean(body.phone, 20),
    email: clean(body.email, 160),
    comment: clean(body.comment, 2000),
    property: clean(body.property, 60),
    area: clean(body.area, 40),
    page: clean(body.page, 200),
    source: clean(body.source, 60),
    sourceLabel: clean(body.sourceLabel, 160),
  }

  const adParams = pickAdParams(body)

  if (!lead.name) return res.status(400).json({ error: "Укажите имя" })
  if (!PHONE_PATTERN.test(lead.phone)) return res.status(400).json({ error: "Некорректный телефон" })
  if (lead.email && !EMAIL_PATTERN.test(lead.email)) {
    return res.status(400).json({ error: "Некорректный email" })
  }
  if (!PROPERTIES.includes(lead.property)) {
    return res.status(400).json({ error: "Выберите объект из списка" })
  }
  if (lead.area && !AREAS_BY_PROPERTY[lead.property]?.includes(lead.area)) {
    return res.status(400).json({ error: "Выберите доступную площадь" })
  }
  if (body.consent !== true) {
    return res.status(400).json({ error: "Требуется согласие на обработку персональных данных" })
  }

  /* Ключ проверяем, но заявку из-за него не теряем: реестр и CRM должны
     получить её в любом случае — это три независимых канала (раздел 15 ТЗ). */
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) console.error("RESEND_API_KEY не задан — письмо не отправлено")

  /* Три канала идут параллельно, чтобы реестр и CRM не добавляли задержки к форме.
     Дожидаемся всех: serverless-инстанс замораживается сразу после ответа,
     и незавершённая запись просто не уйдёт. */
  const [emailed] = await Promise.all([
    apiKey ? sendEmail(lead, apiKey) : false,
    sendToRegistry(lead, adParams),
    saveToCrm(lead, adParams),
  ])

  if (!emailed) {
    return res.status(502).json({ error: "Не удалось отправить заявку" })
  }

  return res.status(200).json({ ok: true })
}

function safeParse(value) {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}
