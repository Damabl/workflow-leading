import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import { BUILDINGS } from "@shared/crm.js"
import { AppSelect } from "../../components/ui/AppSelect"
import { Button } from "../../components/ui/button"
import { Field } from "../components/fields"
import { Toast, type ToastMessage } from "../components/Toast"
import { INPUT_BASE, INPUT_HEIGHT, borderFor } from "../components/fieldStyles"
import { cn } from "../../lib/utils"
import * as api from "../api"
import { areaText } from "./area"
import * as estateApi from "./api"
import type { BuildingDraft, EstateBuildingCard } from "./types"

const EMPTY: BuildingDraft = {
  name: "",
  address: "",
  total_area: "",
  rentable_area: "",
  catalog_key: "",
  photo_url: "",
}

export function BuildingsScreen({ onSignOut }: { onSignOut: () => void }) {
  const [rows, setRows] = useState<EstateBuildingCard[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<BuildingDraft>(EMPTY)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const notify = useCallback((text: string, tone: ToastMessage["tone"]) => {
    setToast({ id: Date.now(), text, tone })
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setRows(await estateApi.fetchBuildings())
    } catch (cause) {
      if (cause instanceof api.CrmError && cause.status === 401) {
        onSignOut()
        return
      }
      notify(cause instanceof Error ? cause.message : "Не удалось загрузить бизнес-центры", "error")
    } finally {
      setLoading(false)
    }
  }, [notify, onSignOut])

  useEffect(() => {
    void load()
  }, [load])

  async function handleCreate() {
    if (saving) return
    setSaving(true)
    setError("")
    try {
      await estateApi.createBuilding(draft)
      setOpen(false)
      setDraft(EMPTY)
      notify("Бизнес-центр создан", "success")
      await load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось сохранить")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-brand-900 sm:text-2xl">Бизнес-центры</h1>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            Структура объектов для аренды. Изменения здесь не публикуются на сайте.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Добавить БЦ
        </Button>
      </div>

      {loading ? (
        <p className="text-ink-muted">Загружаем объекты</p>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-brand-200 bg-white px-6 py-12 text-center">
          <p className="text-[15px] font-semibold text-brand-900">Бизнес-центров пока нет</p>
          <p className="mt-1 text-[13px] text-ink-muted">Создайте первый объект и задайте этажи, блоки и офисы.</p>
          <Button className="mt-4" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Добавить БЦ
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((building) => (
            <Link
              key={building.id}
              to={`/crm/buildings/${building.id}`}
              className="rounded-3xl border border-brand-100 bg-white p-5 shadow-card transition hover:border-brand-300"
            >
              <h2 className="text-lg font-bold text-brand-900">{building.name}</h2>
              <p className="mt-1 text-[13px] text-ink-muted">{building.address}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <dt className="text-ink-soft">Сдаваемая площадь</dt>
                  <dd className="font-semibold text-brand-900">{areaText(building.rentable_area)}</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Активных офисов</dt>
                  <dd className="font-semibold text-brand-900">{building.office_count}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-ink-soft">Нераспределённый остаток</dt>
                  <dd className="font-semibold text-brand-900">{areaText(building.remainder_area)}</dd>
                </div>
              </dl>
            </Link>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-900/50 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl">
            <h2 className="text-lg font-bold text-brand-900">Новый бизнес-центр</h2>
            <div className="mt-4 grid gap-3">
              <Field label="Название" required>
                <input
                  className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                />
              </Field>
              <Field label="Адрес" required>
                <input
                  className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                  value={draft.address}
                  onChange={(event) => setDraft({ ...draft, address: event.target.value })}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Общая площадь, м²" required>
                  <input
                    className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                    value={draft.total_area}
                    onChange={(event) => setDraft({ ...draft, total_area: event.target.value })}
                  />
                </Field>
                <Field label="Сдаваемая площадь, м²" required>
                  <input
                    className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                    value={draft.rentable_area}
                    onChange={(event) => setDraft({ ...draft, rentable_area: event.target.value })}
                  />
                </Field>
              </div>
              <Field label="Объект каталога сайта" hint="Связь по идентификатору, без дубля. На сайт не влияет.">
                <AppSelect
                  value={draft.catalog_key}
                  onChange={(value) => setDraft({ ...draft, catalog_key: value })}
                  options={BUILDINGS}
                  placeholder="Не связан"
                  className={cn(INPUT_HEIGHT, "cursor-pointer")}
                />
              </Field>
              <Field label="Фото, ссылка">
                <input
                  className={cn(INPUT_BASE, INPUT_HEIGHT, borderFor(false))}
                  value={draft.photo_url}
                  onChange={(event) => setDraft({ ...draft, photo_url: event.target.value })}
                />
              </Field>
            </div>
            {error && <p className="mt-3 text-[13px] font-medium text-rose-700">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setOpen(false)
                  setError("")
                }}
                disabled={saving}
              >
                Отмена
              </Button>
              <Button onClick={() => void handleCreate()} disabled={saving}>
                {saving ? "Сохраняем" : "Создать"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-md flex-col gap-2 sm:inset-x-auto sm:right-6">
        {toast && <Toast key={toast.id} toast={toast} onDismiss={() => setToast(null)} />}
      </div>
    </div>
  )
}
