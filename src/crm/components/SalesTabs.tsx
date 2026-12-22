import { NavLink } from "react-router-dom"
import { cn } from "../../lib/utils"

const TABS = [
  { to: "/crm", label: "Заявки", end: true },
  { to: "/crm/board", label: "Доска", end: false },
  { to: "/crm/archive", label: "Архив", end: false },
]

export function SalesTabs() {
  return (
    <div className="mt-4 flex gap-4 border-b border-brand-100">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              "-mb-px border-b-2 pb-2 text-[14px] font-semibold transition-colors",
              isActive
                ? "border-orange-500 text-brand-900"
                : "border-transparent text-ink-muted hover:text-brand-800"
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  )
}
