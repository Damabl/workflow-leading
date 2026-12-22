import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import {
  BOARD_COLUMNS,
  LEAD_FIELD_BY_NAME,
  SOURCE_LABELS,
  isLeadOverdue,
  requiredFieldsFor,
} from "@shared/crm.js"
import { Loader2, Plus, RefreshCw, Search, SlidersHorizontal, X } from "lucide-react"
import { Button } from "../../components/ui/button"
import { cn } from "../../lib/utils"
import { INPUT_BASE, borderFor } from "./fieldStyles"
import { ActiveFilterChips, FiltersPanel } from "./FiltersPanel"
import { LeadModal } from "./LeadModal"
import { LeadStatsBar } from "./LeadStatsBar"
import { SalesTabs } from "./SalesTabs"
import { Toast, type ToastMessage } from "./Toast"
import { ConfirmDialog } from "./ConfirmDialog"
import { EMPTY_FILTERS, activeFilters, toSearchParams } from "../filters"
import { formatAreaRange, formatDate, formatPhone } from "../format"
import * as api from "../api"
import type { Lead, LeadDraft, LeadFilters, LeadStats, LeadStatus } from "../types"

const SETTLE_MS = 280
const SEARCH_DEBOUNCE_MS = 350

const COLUMN_TONE: Record<LeadStatus, string> = {
  Новые: "bg-sky-50/80 border-sky-100",
  Связались: "bg-cyan-50/70 border-cyan-100",
  "Назначен просмотр": "bg-amber-50/70 border-amber-100",
  Переговоры: "bg-violet-50/70 border-violet-100",
  Успешно: "bg-emerald-50/70 border-emerald-100",
  "Отказ / Нецелевые": "bg-rose-50/60 border-rose-100",
}

const COLUMN_DOT: Record<LeadStatus, string> = {
  Новые: "bg-sky-500",
  Связались: "bg-cyan-500",
  "Назначен просмотр": "bg-amber-500",
  Переговоры: "bg-violet-500",
  Успешно: "bg-emerald-500",
  "Отказ / Нецелевые": "bg-rose-500",
}

interface Flight {
  id: number
  lead: Lead
  width: number
  height: number
  x: number
  y: number
  settling: boolean
}

interface PointerDrag {
  id: number
  pointerId: number
  x: number
  y: number
  offsetX: number
  offsetY: number
  width: number
  height: number
  active: boolean
}

function missingForStatus(lead: Lead, status: LeadStatus) {
  return requiredFieldsFor({ ...lead, status }).filter((name) => {
    const value = lead[name as keyof Lead]
    return value === null || value === undefined || value === ""
  })
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function columnAt(x: number, y: number) {
  const target = document.elementFromPoint(x, y)
  return (target?.closest("[data-status]")?.getAttribute("data-status") as LeadStatus | null) ?? null
}

function sourceText(lead: Lead) {
  return lead.source_label || SOURCE_LABELS[lead.source] || "Источник не указан"
}

export function BoardScreen({ onSignOut }: { onSignOut: () => void }) {
  const [filters, setFilters] = useState<LeadFilters>(EMPTY_FILTERS)
  const [search, setSearch] = useState("")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [rows, setRows] = useState<Lead[]>([])
  const [stats, setStats] = useState<LeadStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [openLead, setOpenLead] = useState<Lead | null | undefined>(null)
  const [pendingDelete, setPendingDelete] = useState<Lead | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [draggingId, setDraggingId] = useState<number | null>(null)
  const [overStatus, setOverStatus] = useState<LeadStatus | null>(null)
  const [flight, setFlight] = useState<Flight | null>(null)
  const [landedId, setLandedId] = useState<number | null>(null)

  const dragged = useRef(false)
  const pointerDrag = useRef<PointerDrag | null>(null)
  const rowsRef = useRef(rows)
  const flightRef = useRef<Flight | null>(null)
  const finishing = useRef(false)
  const moveLeadRef = useRef<(lead: Lead, status: LeadStatus) => Promise<void>>(async () => undefined)
  const requestId = useRef(0)

  rowsRef.current = rows
  flightRef.current = flight

  const notify = useCallback((text: string, tone: ToastMessage["tone"]) => {
    setToast({ id: Date.now(), text, tone })
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => (current.q === search ? current : { ...current, q: search }))
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [search])

  const params = useMemo(
    () => toSearchParams(filters, { column: "updated_at", order: "desc" }, undefined, "board").toString(),
    [filters]
  )

  const load = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    try {
      const collected: Lead[] = []
      let page = 1
      let total = 0
      let nextStats: LeadStats | null = null

      do {
        const query = new URLSearchParams(params)
        query.set("page", String(page))
        query.set("page_size", "100")
        const data = await api.fetchLeads(query)
        if (id !== requestId.current) return
        collected.push(...data.rows)
        total = data.total
        nextStats = data.stats
        page += 1
      } while (collected.length < total && page < 20)

      setRows(collected)
      setStats(nextStats)
    } catch (error) {
      if (id !== requestId.current) return
      if (error instanceof api.CrmError && error.status === 401) {
        onSignOut()
        return
      }
      notify(error instanceof Error ? error.message : "Не удалось загрузить доску", "error")
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [params, notify, onSignOut])

  useEffect(() => {
    void load()
  }, [load])

  const grouped = useMemo(() => {
    const map = new Map<string, Lead[]>()
    for (const column of BOARD_COLUMNS) map.set(column.status, [])
    for (const lead of rows) {
      const list = map.get(lead.status) ?? []
      list.push(lead)
      map.set(lead.status, list)
    }
    return map
  }, [rows])

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS)
    setSearch("")
  }

  async function handleSave(draft: LeadDraft) {
    if (openLead) {
      await api.saveLead(openLead.id, draft)
      notify("Лид сохранён", "success")
    } else {
      await api.createLead(draft)
      notify("Лид создан", "success")
    }
    setOpenLead(null)
    await load()
  }

  async function handleArchive(lead: Lead, archived: boolean) {
    try {
      await api.archiveLead(lead.id, archived)
      notify(archived ? "Заявка перенесена в архив" : "Заявка восстановлена", "success")
      setOpenLead(null)
      await load()
    } catch (error) {
      if (error instanceof api.CrmError && error.status === 401) {
        onSignOut()
        return
      }
      notify(error instanceof Error ? error.message : "Не удалось изменить архив", "error")
    }
  }

  async function handleDelete() {
    const lead = pendingDelete
    if (!lead) return
    setDeleting(true)
    try {
      await api.deleteLead(lead.id)
      notify("Лид удалён", "success")
      if (openLead && openLead.id === lead.id) setOpenLead(null)
    } catch (error) {
      if (error instanceof api.CrmError && error.status === 401) {
        onSignOut()
        return
      }
      notify(error instanceof Error ? error.message : "Не удалось удалить лид", "error")
    } finally {
      setDeleting(false)
      setPendingDelete(null)
      await load()
    }
  }

  const clearFlight = useCallback(() => {
    pointerDrag.current = null
    setFlight(null)
    setDraggingId(null)
    setOverStatus(null)
  }, [])

  function landCard(leadId: number) {
    setLandedId(leadId)
    window.setTimeout(() => setLandedId((current) => (current === leadId ? null : current)), SETTLE_MS)
  }

  async function moveLead(lead: Lead, status: LeadStatus) {
    if (lead.status === status) return

    const missing = missingForStatus(lead, status)
    if (missing.length > 0) {
      const labels = missing.map((name) => LEAD_FIELD_BY_NAME.get(name)?.label ?? name)
      notify(`Для статуса «${status}» заполните: ${labels.join(", ")}`, "error")
      setOpenLead({ ...lead, status })
      return
    }

    const previous = lead.status
    setRows((current) => current.map((row) => (row.id === lead.id ? { ...row, status } : row)))

    try {
      if (!prefersReducedMotion() && flightRef.current) {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const dest = document.querySelector(`[data-lead-id="${lead.id}"]`)
        const rect = dest?.getBoundingClientRect()
        if (rect) {
          setFlight((current) =>
            current ? { ...current, settling: true, x: rect.left, y: rect.top } : current
          )
          await new Promise((resolve) => window.setTimeout(resolve, SETTLE_MS))
        }
      }

      landCard(lead.id)

      try {
        const saved = await api.saveLead(lead.id, { status })
        setRows((current) => current.map((row) => (row.id === saved.id ? saved : row)))
        notify(`Статус изменён на «${status}»`, "success")
        void load()
      } catch (error) {
        setRows((current) => current.map((row) => (row.id === lead.id ? { ...row, status: previous } : row)))
        if (error instanceof api.CrmError && error.status === 401) {
          onSignOut()
          return
        }
        notify(error instanceof Error ? error.message : "Не удалось переместить лид", "error")
      }
    } finally {
      clearFlight()
    }
  }

  const finishDrag = useCallback(
    (clientX: number, clientY: number) => {
      const state = pointerDrag.current
      pointerDrag.current = null
      if (!state?.active || finishing.current) {
        if (!finishing.current) clearFlight()
        return
      }

      finishing.current = true
      const column = columnAt(clientX, clientY)
      const moving = rowsRef.current.find((row) => row.id === state.id)

      const done = () => {
        finishing.current = false
        clearFlight()
        window.setTimeout(() => {
          dragged.current = false
        }, 0)
      }

      if (moving && column) {
        void moveLeadRef.current(moving, column).finally(done)
        return
      }

      clearFlight()
      done()
    },
    [clearFlight]
  )

  moveLeadRef.current = moveLead

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const state = pointerDrag.current
      if (!state || finishing.current || event.pointerId !== state.pointerId) return

      if (state.active && event.buttons === 0) {
        finishDrag(event.clientX, event.clientY)
        return
      }

      if (!state.active && Math.hypot(event.clientX - state.x, event.clientY - state.y) < 6) return

      const lead = rowsRef.current.find((row) => row.id === state.id)
      if (!lead) return

      if (!state.active) {
        state.active = true
        dragged.current = true
        setDraggingId(lead.id)
        setFlight({
          id: lead.id,
          lead,
          width: state.width,
          height: state.height,
          x: event.clientX - state.offsetX,
          y: event.clientY - state.offsetY,
          settling: false,
        })
      } else {
        setFlight((current) =>
          current
            ? {
                ...current,
                x: event.clientX - state.offsetX,
                y: event.clientY - state.offsetY,
              }
            : current
        )
      }

      setOverStatus(columnAt(event.clientX, event.clientY))
    }

    const onUp = (event: PointerEvent) => {
      const state = pointerDrag.current
      if (!state || event.pointerId !== state.pointerId) return
      finishDrag(event.clientX, event.clientY)
    }

    const onMouseUp = (event: MouseEvent) => {
      if (!pointerDrag.current) return
      finishDrag(event.clientX, event.clientY)
    }

    const onCancel = () => {
      if (finishing.current) return
      clearFlight()
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onCancel)
    window.addEventListener("lostpointercapture", onCancel)
    window.addEventListener("mouseup", onMouseUp)
    window.addEventListener("blur", onCancel)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onCancel)
      window.removeEventListener("lostpointercapture", onCancel)
      window.removeEventListener("mouseup", onMouseUp)
      window.removeEventListener("blur", onCancel)
    }
  }, [clearFlight, finishDrag])

  const activeCount = activeFilters(filters).filter(([key]) => key !== "q").length

  return (
    <div className="bg-[#eef4fb]">
      <main className="mx-auto w-full max-w-[1800px] px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-brand-900 sm:text-2xl">Доска</h1>
            <LeadStatsBar stats={stats} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Имя, телефон, компания, БЦ"
                className={cn(INPUT_BASE, "h-10 pl-9 pr-9", borderFor(false))}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Очистить поиск"
                  className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-ink-soft hover:bg-brand-50 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFiltersOpen((open) => !open)}
              className={cn("h-10", filtersOpen && "border-brand-400 bg-brand-50")}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Фильтры
              {activeCount > 0 && (
                <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-bold text-white">
                  {activeCount}
                </span>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading} className="h-10">
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </Button>
            <Button size="sm" onClick={() => setOpenLead(undefined)} className="h-10">
              <Plus className="h-4 w-4" />
              Добавить
            </Button>
          </div>
        </div>

        <SalesTabs />
        <FiltersPanel open={filtersOpen} filters={filters} onChange={setFilters} onReset={resetFilters} />
        <ActiveFilterChips
          filters={filters}
          onClear={(key) => {
            if (key === "q") setSearch("")
            setFilters((current) => ({ ...current, [key]: EMPTY_FILTERS[key] }))
          }}
        />

        {loading && rows.length === 0 ? (
          <div className="mt-6 flex items-center gap-2 text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin" />
            Загружаем доску
          </div>
        ) : (
          <div className="mt-4 flex gap-3 overflow-x-auto pb-4">
            {BOARD_COLUMNS.map((column) => {
              const cards = grouped.get(column.status) ?? []
              return (
                <section
                  key={column.status}
                  data-status={column.status}
                  className={cn(
                    "flex w-[270px] shrink-0 flex-col rounded-2xl border p-3 transition-[border-color,box-shadow] duration-200",
                    COLUMN_TONE[column.status],
                    overStatus === column.status && "border-orange-400 shadow-card"
                  )}
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={cn("h-2 w-2 rounded-full", COLUMN_DOT[column.status])} />
                        <h2 className="text-[14px] font-bold text-brand-900">{column.status}</h2>
                      </div>
                      <p className="mt-0.5 pl-4 text-[12px] text-ink-muted">{column.hint}</p>
                    </div>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[12px] font-semibold text-ink-soft">
                      {cards.length}
                    </span>
                  </div>
                  <div data-slot className="min-h-24 space-y-2">
                    {cards.map((lead) => (
                      <BoardCard
                        key={lead.id}
                        lead={lead}
                        dragging={draggingId === lead.id}
                        hidden={flight?.id === lead.id}
                        landed={landedId === lead.id}
                        onPointerDown={(event) => {
                          if (event.button !== 0 || finishing.current) return
                          const rect = event.currentTarget.getBoundingClientRect()
                          pointerDrag.current = {
                            id: lead.id,
                            pointerId: event.pointerId,
                            x: event.clientX,
                            y: event.clientY,
                            offsetX: event.clientX - rect.left,
                            offsetY: event.clientY - rect.top,
                            width: rect.width,
                            height: rect.height,
                            active: false,
                          }
                        }}
                        onOpen={() => {
                          if (dragged.current) return
                          setOpenLead(lead)
                        }}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </main>

      {flight && <FlightCard flight={flight} />}

      {openLead !== null && (
        <LeadModal
          lead={openLead ?? null}
          onClose={() => setOpenLead(null)}
          onSave={handleSave}
          onDelete={setPendingDelete}
          onArchive={openLead ? () => void handleArchive(openLead, true) : undefined}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Удалить лид?"
          description={`Заявка № ${pendingDelete.id} будет удалена без возможности восстановления. Если заявка больше не нужна в работе, лучше перенести её в архив.`}
          confirmLabel="Удалить лид"
          busy={deleting}
          onConfirm={() => void handleDelete()}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-md flex-col gap-2 sm:inset-x-auto sm:right-6">
        {toast && <Toast key={toast.id} toast={toast} onDismiss={() => setToast(null)} />}
      </div>
    </div>
  )
}

function BoardCard({
  lead,
  dragging,
  hidden,
  landed,
  onPointerDown,
  onOpen,
}: {
  lead: Lead
  dragging: boolean
  hidden: boolean
  landed: boolean
  onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onOpen: () => void
}) {
  const overdue = isLeadOverdue(lead)

  return (
    <button
      type="button"
      data-lead-id={lead.id}
      onPointerDown={onPointerDown}
      onClick={onOpen}
      className={cn(
        "w-full cursor-grab touch-none rounded-xl border bg-white px-3 py-2.5 text-left shadow-sm hover:border-brand-300 active:cursor-grabbing",
        overdue ? "border-orange-300 bg-orange-50/70" : "border-white",
        dragging && "border-dashed border-brand-300 opacity-40",
        landed && "funnel-card-land",
        hidden && "opacity-0"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-ink-soft">#{lead.id}</span>
        {overdue && (
          <span className="rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-orange-700">
            Просрочено
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-[14px] font-semibold text-brand-900">
        {lead.name || lead.company || `Заявка № ${lead.id}`}
      </p>
      <p className="truncate text-[12px] text-ink-muted">{formatPhone(lead.phone)}</p>
      {lead.company && <p className="truncate text-[12px] text-ink">{lead.company}</p>}
      <p className="mt-1 truncate text-[12px] text-ink-muted">
        {[lead.property, formatAreaRange(lead.area_from, lead.area_to)].filter((item) => item && item !== "—").join(" · ") ||
          "БЦ и площадь не указаны"}
      </p>
      <p className="truncate text-[12px] text-ink-soft">{sourceText(lead)}</p>
      <p className="truncate text-[12px] text-ink-muted">{lead.manager || "Менеджер не назначен"}</p>
      <p className={cn("mt-1 text-[12px]", overdue ? "font-semibold text-orange-700" : "text-ink-soft")}>
        След. действие: {formatDate(lead.next_action_date)}
      </p>
    </button>
  )
}

function FlightCard({ flight }: { flight: Flight }) {
  const overdue = isLeadOverdue(flight.lead)
  return (
    <div
      className={cn(
        "funnel-card-flight rounded-xl border bg-white px-3 py-2.5",
        overdue ? "border-orange-300" : "border-orange-300",
        flight.settling && "is-settling"
      )}
      style={{
        width: flight.width,
        height: flight.height,
        left: flight.x,
        top: flight.y,
      }}
    >
      <p className="truncate text-[14px] font-semibold text-brand-900">
        {flight.lead.name || flight.lead.company || `Заявка № ${flight.lead.id}`}
      </p>
      <p className="truncate text-[12px] text-ink-muted">{formatPhone(flight.lead.phone)}</p>
    </div>
  )
}
