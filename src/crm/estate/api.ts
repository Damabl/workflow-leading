import { CrmError } from "../api"
import type { BuildingDraft, EstateBuilding, EstateBuildingCard } from "./types"

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
  })

  if (!response.ok) {
    let message = "Не удалось выполнить операцию"
    try {
      const data = (await response.json()) as { error?: string }
      if (data?.error) message = data.error
    } catch {
      /* тело ответа может быть пустым */
    }
    throw new CrmError(message, response.status)
  }

  return (await response.json()) as T
}

const mutate = <T>(url: string, method: string, body: Record<string, unknown>) =>
  request<T>(url, {
    method,
    body: JSON.stringify({ ...body, idempotency_key: crypto.randomUUID() }),
  })

export const fetchBuildings = () =>
  request<{ buildings: EstateBuildingCard[] }>("/api/crm/buildings").then((data) => data.buildings)

export const fetchBuilding = (id: number) =>
  request<{ building: EstateBuilding }>(`/api/crm/buildings?id=${id}`).then((data) => data.building)

export const createBuilding = (draft: BuildingDraft) =>
  mutate<{ building: EstateBuilding }>("/api/crm/buildings", "POST", { ...draft })

export const updateBuilding = (id: number, revision: number, draft: BuildingDraft) =>
  mutate<{ building: EstateBuilding }>("/api/crm/buildings", "PATCH", { id, revision, ...draft })

export const createFloor = (
  buildingId: number,
  revision: number,
  draft: { name: string; rentable_area: string }
) => mutate<{ building: EstateBuilding }>("/api/crm/floors", "POST", { building_id: buildingId, revision, ...draft })

export const archiveFloor = (id: number, revision: number) =>
  mutate<{ building: EstateBuilding }>("/api/crm/floors", "POST", { action: "archive", id, revision })

export const createBlock = (
  floorId: number,
  revision: number,
  draft: { label: string; area: string }
) => mutate<{ building: EstateBuilding }>("/api/crm/blocks", "POST", { floor_id: floorId, revision, ...draft })

export const archiveBlock = (id: number, revision: number) =>
  mutate<{ building: EstateBuilding }>("/api/crm/blocks", "POST", { action: "archive", id, revision })

export const createUnits = (
  blockId: number,
  revision: number,
  payload: { whole_block?: boolean; name?: string; units?: Array<{ name: string; area: string }> }
) => mutate<{ building: EstateBuilding }>("/api/crm/units", "POST", { block_id: blockId, revision, ...payload })

export const updateUnit = (id: number, revision: number, draft: { name: string; area: string }) =>
  mutate<{ building: EstateBuilding }>("/api/crm/units", "PATCH", { id, revision, ...draft })

export const archiveUnit = (id: number, revision: number) =>
  mutate<{ building: EstateBuilding }>("/api/crm/units", "POST", { action: "archive", id, revision })

export const splitUnit = (id: number, revision: number, units: Array<{ name: string; area: string }>) =>
  mutate<{ building: EstateBuilding }>("/api/crm/units", "POST", { action: "split", id, revision, units })

export const mergeUnits = (ids: number[], revision: number, name: string) =>
  mutate<{ building: EstateBuilding }>("/api/crm/units", "POST", { action: "merge", ids, revision, name })
