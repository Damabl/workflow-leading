import type { LeadStats } from "../types"

const ITEMS: Array<{ key: keyof LeadStats; label: string; warn?: boolean }> = [
  { key: "active", label: "Активные заявки" },
  { key: "new", label: "Новые заявки" },
  { key: "in_work", label: "В работе" },
  { key: "viewings", label: "Назначенные просмотры" },
  { key: "overdue", label: "Просроченные действия", warn: true },
  { key: "success", label: "Успешные сделки" },
  { key: "rejected", label: "Отказы" },
]

export function LeadStatsBar({ stats }: { stats: LeadStats | null }) {
  return (
    <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-ink-muted">
      {ITEMS.map((item) => (
        <span key={item.key}>
          {item.label}:{" "}
          <span className={item.warn && (stats?.[item.key] ?? 0) > 0 ? "font-semibold text-orange-600" : "font-semibold text-brand-800"}>
            {stats ? stats[item.key] : "—"}
          </span>
        </span>
      ))}
    </p>
  )
}
