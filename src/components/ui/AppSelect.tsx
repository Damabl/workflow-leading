import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"

interface AppSelectOption {
  value: string
  label: string
}

interface AppSelectProps {
  value: string
  onChange: (value: string) => void
  options: readonly (string | AppSelectOption)[]
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}

interface MenuPosition {
  top: number
  left: number
  width: number
  maxHeight: number
  openUp: boolean
}

const MENU_GAP = 6
const MENU_MAX = 280

function normalize(options: readonly (string | AppSelectOption)[]): AppSelectOption[] {
  return options.map((option) => (typeof option === "string" ? { value: option, label: option } : option))
}

/**
 * Выпадающий список проекта: меню рисуется само, без системного select.
 * Портал нужен, чтобы список не обрезался карточкой лида и панелью фильтров.
 */
export function AppSelect({
  value,
  onChange,
  options,
  placeholder,
  invalid,
  disabled,
  id,
  name,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: AppSelectProps) {
  const autoId = useId()
  const triggerId = id ?? autoId
  const listId = `${triggerId}-list`
  const items = useMemo(() => normalize(options), [options])
  const selected = items.find((item) => item.value === value)
  const showPlaceholder =
    placeholder !== undefined && !items.some((item) => item.value === "" || item.label === placeholder)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [position, setPosition] = useState<MenuPosition | null>(null)

  const close = () => {
    setOpen(false)
    setPosition(null)
  }

  const openMenu = () => {
    if (disabled) return
    const selectedIndex = items.findIndex((item) => item.value === value)
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
    setOpen(true)
  }

  const choose = useCallback(
    (next: string) => {
      onChange(next)
      setOpen(false)
      setPosition(null)
      triggerRef.current?.focus()
    },
    [onChange]
  )

  useLayoutEffect(() => {
    if (!open) return

    const update = () => {
      const trigger = triggerRef.current
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom - MENU_GAP - 8
      const spaceAbove = rect.top - MENU_GAP - 8
      const openUp = spaceBelow < 160 && spaceAbove > spaceBelow
      const maxHeight = Math.max(120, Math.min(MENU_MAX, openUp ? spaceAbove : spaceBelow))
      setPosition({
        top: openUp ? rect.top - MENU_GAP : rect.bottom + MENU_GAP,
        left: rect.left,
        width: rect.width,
        maxHeight,
        openUp,
      })
    }

    update()
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    return () => {
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      close()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()
        close()
        triggerRef.current?.focus()
        return
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault()
        setActiveIndex((current) => {
          if (items.length === 0) return 0
          const delta = event.key === "ArrowDown" ? 1 : -1
          return (current + delta + items.length) % items.length
        })
        return
      }

      if (event.key === "Home") {
        event.preventDefault()
        setActiveIndex(0)
        return
      }

      if (event.key === "End") {
        event.preventDefault()
        setActiveIndex(Math.max(0, items.length - 1))
        return
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        const item = items[activeIndex]
        if (item) choose(item.value)
      }
    }

    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown, true)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown, true)
    }
  }, [open, items, activeIndex, choose])

  useEffect(() => {
    if (!open) return
    const active = menuRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    active?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, open])

  return (
    <>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={ariaInvalid ?? invalid ?? undefined}
        aria-describedby={ariaDescribedBy}
        onClick={(event) => {
          /* Поле часто лежит внутри <label>: без этого клик по кнопке срабатывает дважды и список сразу закрывается. */
          event.preventDefault()
          event.stopPropagation()
          if (open) close()
          else openMenu()
        }}
        onKeyDown={(event) => {
          if (open) return
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            openMenu()
          }
        }}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-[14px] text-ink transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-orange-400/60",
          "disabled:cursor-not-allowed disabled:bg-brand-50/60 disabled:text-ink-muted",
          invalid || ariaInvalid ? "border-rose-400 focus:ring-rose-300" : "border-brand-200 hover:border-brand-300",
          className
        )}
      >
        <span className={cn("min-w-0 truncate", !selected && "text-ink-soft")}>
          {selected?.label ?? placeholder ?? ""}
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-soft transition-transform", open && "rotate-180")} />
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-labelledby={triggerId}
            className="fixed z-[100] overflow-auto rounded-xl border border-brand-100 bg-white py-1 shadow-float"
            style={{
              top: position.openUp ? undefined : position.top,
              bottom: position.openUp ? window.innerHeight - position.top : undefined,
              left: position.left,
              width: position.width,
              maxHeight: position.maxHeight,
            }}
          >
            {showPlaceholder && (
              <SelectOptionRow
                index={-1}
                label={placeholder}
                selected={value === ""}
                active={false}
                muted
                onChoose={() => choose("")}
              />
            )}
            {items.map((item, index) => (
              <SelectOptionRow
                key={item.value || item.label}
                index={index}
                label={item.label}
                selected={item.value === value}
                active={index === activeIndex}
                onChoose={() => choose(item.value)}
                onActive={() => setActiveIndex(index)}
              />
            ))}
          </div>,
          document.body
        )}
    </>
  )
}

function SelectOptionRow({
  index,
  label,
  selected,
  active,
  muted,
  onChoose,
  onActive,
}: {
  index: number
  label: string
  selected: boolean
  active: boolean
  muted?: boolean
  onChoose: () => void
  onActive?: () => void
}) {
  return (
    <button
      type="button"
      role="option"
      data-index={index}
      aria-selected={selected}
      onMouseEnter={onActive}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onChoose}
      className={cn(
        "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[14px] transition-colors",
        muted && "text-ink-soft",
        active ? "bg-brand-50 text-brand-900" : "text-ink",
        selected && "font-semibold text-brand-900"
      )}
    >
      <span className="min-w-0 truncate">{label}</span>
      {selected && <Check className="h-4 w-4 shrink-0 text-orange-500" />}
    </button>
  )
}
