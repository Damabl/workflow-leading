import { useCallback, useEffect, useMemo, useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { Plus } from "lucide-react"
import { AppSelect } from "../../components/ui/AppSelect"
import { Button } from "../../components/ui/button"
import { cn } from "../../lib/utils"
import { Toast, type ToastMessage } from "../components/Toast"
import { INPUT_BASE, INPUT_HEIGHT, borderFor } from "../components/fieldStyles"
import * as api from "../api"
import { areaInputValue, areaText, parseArea } from "./area"
import * as estateApi from "./api"
import type { EstateBlock, EstateBuilding, EstateFloor, EstateUnit } from "./types"

type ViewMode = "chess" | "list"
type PanelMode = "view" | "edit" | "split" | "merge"

export function BuildingWorkspace({ onSignOut }: { onSignOut: () => void }) {
  const location = useLocation()
  const buildingId = Number(location.pathname.split("/").pop())
  const [params, setParams] = useSearchParams()
  const [building, setBuilding] = useState<EstateBuilding | null>(null)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [panel, setPanel] = useState<PanelMode>("view")
  const [mergeIds, setMergeIds] = useState<number[]>([])
  const [archiveOpen, setArchiveOpen] = useState(false)

  const view = (params.get("view") === "list" ? "list" : "chess") as ViewMode
  const floorId = Number(params.get("floor") || 0)
  const blockId = Number(params.get("block") || 0)

  const notify = useCallback((text: string, tone: ToastMessage["tone"]) => {
    setToast({ id: Date.now(), text, tone })
  }, [])

  const load = useCallback(async () => {
    if (!Number.isInteger(buildingId) || buildingId <= 0) return
    setLoading(true)
    try {
      setBuilding(await estateApi.fetchBuilding(buildingId))
    } catch (cause) {
      if (cause instanceof api.CrmError && cause.status === 401) {
        onSignOut()
        return
      }
      notify(cause instanceof Error ? cause.message : "Не удалось загрузить бизнес-центр", "error")
    } finally {
      setLoading(false)
    }
  }, [buildingId, notify, onSignOut])

  useEffect(() => {
    void load()
  }, [load])

  const floor = building?.floors.find((item) => item.id === floorId) ?? building?.floors[0] ?? null
  const block =
    floor?.blocks.find((item) => item.id === blockId) ?? (floor?.blocks.length === 1 ? floor.blocks[0] : null)

  useEffect(() => {
    if (!building || !floor) return
    const next = new URLSearchParams(params)
    let changed = false
    if (String(floor.id) !== params.get("floor")) {
      next.set("floor", String(floor.id))
      changed = true
    }
    if (block && String(block.id) !== params.get("block")) {
      next.set("block", String(block.id))
      changed = true
    }
    if (changed) setParams(next, { replace: true })
  }, [block, building, floor, params, setParams])

  const units = useMemo(() => {
    if (!floor) return []
    const blocks = block ? [block] : floor.blocks
    return blocks.flatMap((item) => item.units.map((unit) => ({ unit, block: item })))
  }, [block, floor])

  const selected = units.find((item) => item.unit.id === selectedId)?.unit ?? null
  const selectedBlock = units.find((item) => item.unit.id === selectedId)?.block ?? block

  const stats = block
    ? {
        area: block.area,
        allocated: block.allocated_area,
        remainder: block.remainder_area,
        offices: block.office_count,
      }
    : floor
      ? {
          area: floor.rentable_area,
          allocated: floor.allocated_area,
          remainder: floor.remainder_area,
          offices: floor.blocks.reduce((sum, item) => sum + item.office_count, 0),
        }
      : building
        ? {
            area: building.rentable_area,
            allocated: building.allocated_area,
            remainder: building.remainder_area,
            offices: building.office_count,
          }
        : null

  function setView(next: ViewMode) {
    const copy = new URLSearchParams(params)
    copy.set("view", next)
    setParams(copy)
  }

  function selectFloor(nextId: number) {
    const copy = new URLSearchParams(params)
    copy.set("floor", String(nextId))
    copy.delete("block")
    setParams(copy)
    setSelectedId(null)
  }

  function selectBlock(nextId: string) {
    const copy = new URLSearchParams(params)
    if (nextId) copy.set("block", nextId)
    else copy.delete("block")
    setParams(copy)
    setSelectedId(null)
  }

  async function run(action: () => Promise<EstateBuilding | { ok: true }>, success: string) {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      const result = await action()
      if ("floors" in result) setBuilding(result)
      else await load()
      notify(success, "success")
      setPanel("view")
      setMergeIds([])
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Не удалось сохранить"
      setError(message)
      if (cause instanceof api.CrmError && cause.status === 409) await load()
    } finally {
      setBusy(false)
    }
  }

  if (loading && !building) {
    return <p className="px-4 py-5 text-ink-muted sm:px-6">Загружаем бизнес-центр</p>
  }

  if (!building) {
    return (
      <div className="px-4 py-5 sm:px-6">
        <p className="text-ink-muted">Бизнес-центр не найден</p>
        <Link to="/crm/buildings" className="mt-3 inline-block text-brand-700">
          К списку
        </Link>
      </div>
    )
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link to="/crm/buildings" className="text-[13px] font-medium text-brand-700">
            Бизнес-центры
          </Link>
          <h1 className="mt-1 text-xl font-bold text-brand-900 sm:text-2xl">{building.name}</h1>
          <p className="text-[13px] text-ink-muted">
            {floor ? `${floor.name} этаж` : "Нет этажей"}
            {block ? ` / Блок ${block.label}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setArchiveOpen((value) => !value)}>
            {archiveOpen ? "К шахматке" : "Архив"}
          </Button>
          <Button
            onClick={() => {
              if (!block) {
                notify("Сначала выберите блок", "error")
                return
              }
              setSelectedId(null)
              setPanel("view")
              setError("")
              document.getElementById("add-office")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            <Plus className="h-4 w-4" />
            Добавить офис
          </Button>
        </div>
      </div>

      {stats && (
        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label={block ? "Площадь блока" : "Сдаваемая площадь"} value={areaText(stats.area)} />
          <Stat label="В офисах" value={areaText(stats.allocated)} />
          <Stat label="Остаток" value={areaText(stats.remainder)} />
          <Stat label="Офисов" value={String(stats.offices)} />
        </div>
      )}

      <StructureBar
        building={building}
        floor={floor}
        block={block}
        busy={busy}
        onFloor={selectFloor}
        onBlock={selectBlock}
        onChanged={setBuilding}
        onError={setError}
        onUnauthorized={onSignOut}
      />

      {error && <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-[13px] font-medium text-rose-700">{error}</p>}

      {archiveOpen ? (
        <ArchiveList units={building.archived_units} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="mb-3 flex gap-4 border-b border-brand-100">
              <button
                type="button"
                onClick={() => setView("chess")}
                className={cn(
                  "border-b-2 px-1 pb-2 text-[14px] font-semibold",
                  view === "chess" ? "border-brand-600 text-brand-800" : "border-transparent text-ink-muted"
                )}
              >
                Шахматка
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={cn(
                  "border-b-2 px-1 pb-2 text-[14px] font-semibold",
                  view === "list" ? "border-brand-600 text-brand-800" : "border-transparent text-ink-muted"
                )}
              >
                Список
              </button>
            </div>

            {units.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-brand-200 bg-white px-4 py-8 text-center text-[14px] text-ink-muted">
                В выбранном блоке пока нет офисов
              </p>
            ) : view === "chess" ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {units.map(({ unit, block: unitBlock }) => (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(unit.id)
                      setPanel("view")
                      setError("")
                    }}
                    className={cn(
                      "rounded-2xl border bg-white p-4 text-left shadow-card",
                      selectedId === unit.id ? "border-brand-500" : "border-brand-100"
                    )}
                  >
                    <p className="text-[15px] font-bold text-brand-900">Офис {unit.name}</p>
                    <p className="mt-1 text-xl font-extrabold text-brand-900">{areaText(unit.area)}</p>
                    <p className="mt-1 text-[12px] text-ink-muted">Блок {unitBlock.label}</p>
                  </button>
                ))}
                {block && (
                  <button
                    type="button"
                    onClick={() => document.getElementById("add-office")?.scrollIntoView({ behavior: "smooth" })}
                    className="flex min-h-[120px] flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-white text-brand-700"
                  >
                    <Plus className="h-5 w-5" />
                    Добавить
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-brand-100 bg-white">
                <table className="min-w-full text-left text-[14px]">
                  <thead className="bg-brand-50 text-[12px] uppercase tracking-wide text-ink-soft">
                    <tr>
                      <th className="px-4 py-3">Офис</th>
                      <th className="px-4 py-3">Блок</th>
                      <th className="px-4 py-3">Площадь</th>
                    </tr>
                  </thead>
                  <tbody>
                    {units.map(({ unit, block: unitBlock }) => (
                      <tr
                        key={unit.id}
                        className={cn("cursor-pointer border-t border-brand-50", selectedId === unit.id && "bg-brand-50")}
                        onClick={() => {
                          setSelectedId(unit.id)
                          setPanel("view")
                        }}
                      >
                        <td className="px-4 py-3 font-semibold text-brand-900">{unit.name}</td>
                        <td className="px-4 py-3">{unitBlock.label}</td>
                        <td className="px-4 py-3">{areaText(unit.area)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {block && (
              <AddOfficeForm
                block={block}
                busy={busy}
                onSubmit={(payload) =>
                  run(() => estateApi.createUnits(block.id, building.revision, payload).then((data) => data.building), "Офисы сохранены")
                }
              />
            )}
          </div>

          <OfficePanel
            key={selected?.id ?? "empty"}
            unit={selected}
            block={selectedBlock}
            floor={floor}
            units={units.map((item) => item.unit)}
            panel={panel}
            mergeIds={mergeIds}
            busy={busy}
            error={error}
            onPanel={setPanel}
            onMergeIds={setMergeIds}
            onClose={() => {
              setSelectedId(null)
              setPanel("view")
              setMergeIds([])
            }}
            onSave={(draft) =>
              selected &&
              run(
                () => estateApi.updateUnit(selected.id, building.revision, draft).then((data) => data.building),
                "Офис сохранён"
              )
            }
            onSplit={(rows) =>
              selected &&
              run(
                () => estateApi.splitUnit(selected.id, building.revision, rows).then((data) => data.building),
                "Офис разделён"
              )
            }
            onMerge={(name) =>
              run(
                () => estateApi.mergeUnits(mergeIds, building.revision, name).then((data) => data.building),
                "Офисы объединены"
              )
            }
            onArchive={() =>
              selected &&
              run(
                () => estateApi.archiveUnit(selected.id, building.revision).then((data) => data.building),
                "Офис архивирован"
              )
            }
          />
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-md flex-col gap-2 sm:inset-x-auto sm:right-6">
        {toast && <Toast key={toast.id} toast={toast} onDismiss={() => setToast(null)} />}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white px-4 py-3">
      <p className="text-[12px] text-ink-soft">{label}</p>
      <p className="mt-1 text-xl font-extrabold text-brand-900">{value}</p>
    </div>
  )
}

function ArchiveList({ units }: { units: EstateUnit[] }) {
  if (units.length === 0) {
    return <p className="text-[14px] text-ink-muted">Архив помещений пуст</p>
  }

  return (
    <div className="space-y-3">
      {units.map((unit) => (
        <div key={unit.id} className="rounded-2xl border border-brand-100 bg-white p-4">
          <p className="font-semibold text-brand-900">
            Офис {unit.name} · {areaText(unit.area)}
          </p>
          <p className="mt-1 text-[12px] text-ink-muted">
            Архив: {unit.archived_at ? new Date(unit.archived_at).toLocaleString("ru-RU") : "—"}
          </p>
          {unit.successors.length > 0 && (
            <p className="mt-1 text-[13px] text-ink-muted">
              Созданы: {unit.successors.map((item) => `офис ${item.name} (${areaText(item.area)})`).join(", ")}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

function AddOfficeForm({
  block,
  busy,
  onSubmit,
}: {
  block: EstateBlock
  busy: boolean
  onSubmit: (payload: { whole_block?: boolean; name?: string; units?: Array<{ name: string; area: string }> }) => void
}) {
  const [name, setName] = useState("")
  const [rows, setRows] = useState([{ name: "", area: "" }])

  return (
    <div id="add-office" className="mt-5 rounded-2xl border border-brand-100 bg-white p-4">
      <h2 className="text-[15px] font-bold text-brand-900">Добавить офис в блок {block.label}</h2>
      <p className="mt-1 text-[13px] text-ink-muted">Остаток: {areaText(block.remainder_area)}</p>

      {block.office_count === 0 && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
            placeholder="Номер офиса на весь блок"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Button
            disabled={busy || !name.trim()}
            onClick={() => onSubmit({ whole_block: true, name })}
          >
            Создать один офис
          </Button>
        </div>
      )}

      <div className="mt-4 space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-2">
            <input
              className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
              placeholder="Номер"
              value={row.name}
              onChange={(event) =>
                setRows((current) => current.map((item, i) => (i === index ? { ...item, name: event.target.value } : item)))
              }
            />
            <input
              className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
              placeholder="Площадь, м²"
              value={row.area}
              onChange={(event) =>
                setRows((current) => current.map((item, i) => (i === index ? { ...item, area: event.target.value } : item)))
              }
            />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setRows((current) => [...current, { name: "", area: "" }])}>
          Ещё строка
        </Button>
        <Button disabled={busy} onClick={() => onSubmit({ units: rows })}>
          Сохранить офисы
        </Button>
      </div>
    </div>
  )
}

function OfficePanel({
  unit,
  block,
  floor,
  units,
  panel,
  mergeIds,
  busy,
  error,
  onPanel,
  onMergeIds,
  onClose,
  onSave,
  onSplit,
  onMerge,
  onArchive,
}: {
  unit: EstateUnit | null
  block: EstateBlock | null
  floor: EstateFloor | null
  units: EstateUnit[]
  panel: PanelMode
  mergeIds: number[]
  busy: boolean
  error: string
  onPanel: (mode: PanelMode) => void
  onMergeIds: (ids: number[]) => void
  onClose: () => void
  onSave: (draft: { name: string; area: string }) => void
  onSplit: (rows: Array<{ name: string; area: string }>) => void
  onMerge: (name: string) => void
  onArchive: () => void
}) {
  const [name, setName] = useState(unit?.name ?? "")
  const [area, setArea] = useState(unit ? areaInputValue(unit.area) : "")
  const [splitRows, setSplitRows] = useState([
    { name: "", area: "" },
    { name: "", area: "" },
  ])
  const [mergeName, setMergeName] = useState("")
  const [confirm, setConfirm] = useState<"split" | "merge" | "archive" | null>(null)

  if (!unit || !block || !floor) {
    return (
      <aside className="rounded-2xl border border-brand-100 bg-white p-4 text-[14px] text-ink-muted">
        Выберите офис, чтобы изменить номер, площадь или планировку.
      </aside>
    )
  }

  const splitSum = splitRows.reduce((sum, row) => sum + (parseArea(row.area) ?? 0), 0)
  const mergeArea = units.filter((item) => mergeIds.includes(item.id)).reduce((sum, item) => sum + item.area, 0)

  return (
    <aside className="rounded-2xl border border-brand-100 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-brand-900">Офис {unit.name}</h2>
          <p className="text-[13px] text-ink-muted">
            Блок {block.label} / {floor.name} этаж
          </p>
          <p className="mt-2 text-2xl font-extrabold text-brand-900">{areaText(unit.area)}</p>
        </div>
        <button type="button" onClick={onClose} className="text-ink-soft">
          ×
        </button>
      </div>

      {panel === "view" && (
        <div className="mt-4 flex flex-col items-start gap-2">
          <button type="button" className="text-[14px] font-semibold text-brand-700" onClick={() => onPanel("edit")}>
            Изменить
          </button>
          <button type="button" className="text-[14px] font-semibold text-brand-700" onClick={() => onPanel("split")}>
            Разделить
          </button>
          <button
            type="button"
            className="text-[14px] font-semibold text-brand-700"
            onClick={() => {
              onMergeIds([unit.id])
              onPanel("merge")
            }}
          >
            Объединить
          </button>
          <button type="button" className="text-[14px] font-semibold text-brand-700" onClick={() => setConfirm("archive")}>
            В архив
          </button>
        </div>
      )}

      {panel === "edit" && (
        <div className="mt-4 space-y-2">
          <input className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))} value={name} onChange={(e) => setName(e.target.value)} />
          <input className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))} value={area} onChange={(e) => setArea(e.target.value)} />
          <div className="flex gap-2">
            <Button disabled={busy} onClick={() => onSave({ name, area })}>
              Сохранить
            </Button>
            <Button variant="outline" onClick={() => onPanel("view")}>
              Отмена
            </Button>
          </div>
        </div>
      )}

      {panel === "split" && (
        <div className="mt-4 space-y-2">
          {splitRows.map((row, index) => (
            <div key={index} className="grid grid-cols-2 gap-2">
              <input
                className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                placeholder="Номер"
                value={row.name}
                onChange={(event) =>
                  setSplitRows((current) =>
                    current.map((item, i) => (i === index ? { ...item, name: event.target.value } : item))
                  )
                }
              />
              <input
                className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                placeholder="Площадь"
                value={row.area}
                onChange={(event) =>
                  setSplitRows((current) =>
                    current.map((item, i) => (i === index ? { ...item, area: event.target.value } : item))
                  )
                }
              />
            </div>
          ))}
          <p className="text-[13px] text-ink-muted">
            Сумма {areaText(splitSum)} из {areaText(unit.area)}. Разница {areaText(unit.area - splitSum)}.
          </p>
          <Button variant="outline" onClick={() => setSplitRows((current) => [...current, { name: "", area: "" }])}>
            Ещё офис
          </Button>
          <div className="flex gap-2">
            <Button disabled={busy} onClick={() => setConfirm("split")}>
              Проверить и разделить
            </Button>
            <Button variant="outline" onClick={() => onPanel("view")}>
              Отмена
            </Button>
          </div>
        </div>
      )}

      {panel === "merge" && (
        <div className="mt-4 space-y-2">
          {block.units.map((item) => (
            <label key={item.id} className="flex items-center gap-2 text-[14px]">
              <input
                type="checkbox"
                checked={mergeIds.includes(item.id)}
                onChange={(event) =>
                  onMergeIds(
                    event.target.checked ? [...mergeIds, item.id] : mergeIds.filter((id) => id !== item.id)
                  )
                }
              />
              Офис {item.name} · {areaText(item.area)}
            </label>
          ))}
          <input
            className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
            placeholder="Номер нового офиса"
            value={mergeName}
            onChange={(event) => setMergeName(event.target.value)}
          />
          <p className="text-[13px] text-ink-muted">Площадь нового офиса: {areaText(mergeArea)}</p>
          <div className="flex gap-2">
            <Button disabled={busy || mergeIds.length < 2} onClick={() => setConfirm("merge")}>
              Объединить
            </Button>
            <Button variant="outline" onClick={() => onPanel("view")}>
              Отмена
            </Button>
          </div>
        </div>
      )}

      {confirm && (
        <div className="mt-4 rounded-xl bg-brand-50 p-3 text-[13px]">
          {confirm === "archive" && (
            <p>
              Офис {unit.name} ({areaText(unit.area)}) уйдёт в архив, площадь вернётся в остаток блока.
            </p>
          )}
          {confirm === "split" && (
            <p>
              Офис {unit.name} будет архивирован. Появятся {splitRows.length} новых офиса общей площадью{" "}
              {areaText(splitSum)}.
            </p>
          )}
          {confirm === "merge" && (
            <p>
              Выбранные офисы уйдут в архив. Будет создан офис {mergeName || "без номера"} площадью {areaText(mergeArea)}.
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <Button
              disabled={busy}
              onClick={() => {
                if (confirm === "archive") onArchive()
                if (confirm === "split") onSplit(splitRows)
                if (confirm === "merge") onMerge(mergeName)
                setConfirm(null)
              }}
            >
              Подтвердить
            </Button>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Отмена
            </Button>
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-[13px] font-medium text-rose-700">{error}</p>}
    </aside>
  )
}

function StructureBar({
  building,
  floor,
  block,
  busy,
  onFloor,
  onBlock,
  onChanged,
  onError,
  onUnauthorized,
}: {
  building: EstateBuilding
  floor: EstateFloor | null
  block: EstateBlock | null
  busy: boolean
  onFloor: (id: number) => void
  onBlock: (id: string) => void
  onChanged: (building: EstateBuilding) => void
  onError: (message: string) => void
  onUnauthorized: () => void
}) {
  const [floorName, setFloorName] = useState("")
  const [floorArea, setFloorArea] = useState("")
  const [blockLabel, setBlockLabel] = useState("")
  const [blockArea, setBlockArea] = useState("")
  const [editBuilding, setEditBuilding] = useState(false)
  const [name, setName] = useState(building.name)
  const [address, setAddress] = useState(building.address)
  const [total, setTotal] = useState(areaInputValue(building.total_area))
  const [rentable, setRentable] = useState(areaInputValue(building.rentable_area))

  async function wrap(action: () => Promise<{ building: EstateBuilding }>) {
    try {
      const result = await action()
      onChanged(result.building)
      onError("")
    } catch (cause) {
      if (cause instanceof api.CrmError && cause.status === 401) onUnauthorized()
      onError(cause instanceof Error ? cause.message : "Не удалось сохранить")
    }
  }

  return (
    <div className="mb-4 space-y-3 rounded-2xl border border-brand-100 bg-white p-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-[13px]">
          Этаж
          <AppSelect
            className={cn(INPUT_HEIGHT, "mt-1 min-w-36 cursor-pointer")}
            value={floor ? String(floor.id) : ""}
            onChange={(value) => onFloor(Number(value))}
            options={building.floors.map((item) => ({ value: String(item.id), label: item.name }))}
          />
        </label>
        <label className="text-[13px]">
          Блок
          <AppSelect
            className={cn(INPUT_HEIGHT, "mt-1 min-w-36 cursor-pointer")}
            value={block ? String(block.id) : ""}
            onChange={onBlock}
            placeholder="Все блоки этажа"
            options={(floor?.blocks ?? []).map((item) => ({ value: String(item.id), label: item.label }))}
          />
        </label>
        <Button variant="outline" onClick={() => setEditBuilding((value) => !value)}>
          Изменить БЦ
        </Button>
        {floor && floor.blocks.length === 0 && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void wrap(() => estateApi.archiveFloor(floor.id, building.revision))}
          >
            Архив этажа
          </Button>
        )}
        {block && block.office_count === 0 && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void wrap(() => estateApi.archiveBlock(block.id, building.revision))}
          >
            Архив блока
          </Button>
        )}
      </div>

      {editBuilding && (
        <div className="grid gap-2 sm:grid-cols-2">
          <input className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))} value={name} onChange={(e) => setName(e.target.value)} />
          <input className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))} value={address} onChange={(e) => setAddress(e.target.value)} />
          <input className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))} value={total} onChange={(e) => setTotal(e.target.value)} />
          <input className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))} value={rentable} onChange={(e) => setRentable(e.target.value)} />
          <Button
            disabled={busy}
            onClick={() =>
              void wrap(() =>
                estateApi.updateBuilding(building.id, building.revision, {
                  name,
                  address,
                  total_area: total,
                  rentable_area: rentable,
                  catalog_key: building.catalog_key ?? "",
                  photo_url: building.photo_url ?? "",
                })
              )
            }
          >
            Сохранить БЦ
          </Button>
        </div>
      )}

      <div className="grid gap-2 lg:grid-cols-2">
        <div className="flex flex-wrap gap-2">
          <input
            className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false), "w-28")}
            placeholder="Этаж"
            value={floorName}
            onChange={(event) => setFloorName(event.target.value)}
          />
          <input
            className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false), "w-36")}
            placeholder="Площадь, м²"
            value={floorArea}
            onChange={(event) => setFloorArea(event.target.value)}
          />
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              void wrap(() => estateApi.createFloor(building.id, building.revision, { name: floorName, rentable_area: floorArea }))
            }
          >
            Добавить этаж
          </Button>
        </div>
        {floor && (
          <div className="flex flex-wrap gap-2">
            <input
              className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false), "w-28")}
              placeholder="Блок"
              value={blockLabel}
              onChange={(event) => setBlockLabel(event.target.value)}
            />
            <input
              className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false), "w-36")}
              placeholder="Площадь, м²"
              value={blockArea}
              onChange={(event) => setBlockArea(event.target.value)}
            />
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                void wrap(() => estateApi.createBlock(floor.id, building.revision, { label: blockLabel, area: blockArea }))
              }
            >
              Добавить блок
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
