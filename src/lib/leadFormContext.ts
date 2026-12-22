import { createContext, useContext } from "react"
import type { LeadSource } from "./leadForm"

export interface OpenLeadFormOptions {
  source: LeadSource
  /** Подставляется автоматически на странице конкретного объекта */
  property?: string
  /** Площадь, выбранная в карточке доступных вариантов */
  area?: string
}

export interface LeadFormContextValue {
  openLeadForm: (options: OpenLeadFormOptions) => void
  closeLeadForm: () => void
}

export const LeadFormContext = createContext<LeadFormContextValue | null>(null)

export function useLeadForm(): LeadFormContextValue {
  const context = useContext(LeadFormContext)
  if (!context) {
    throw new Error("useLeadForm должен использоваться внутри <LeadFormProvider>")
  }
  return context
}
