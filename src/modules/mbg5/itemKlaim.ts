import type { ItemKlaimMasukan } from './api/claimSchema'

export interface DrafItemKlaim {
  budgetComponentId: string
  description: string
  quantity: number | string | null
  unitPrice: number | string | null
  pesananId: string
}

export function nominalItem(item: DrafItemKlaim) {
  const quantity = Number(item.quantity)
  const unitPrice = Number(item.unitPrice)
  const amount = quantity * unitPrice
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 2147483647 ||
    unitPrice < 1 ||
    !Number.isSafeInteger(unitPrice) ||
    !Number.isSafeInteger(amount)
  ) {
    return 0
  }
  return amount
}

export function masukanItem(item: DrafItemKlaim): ItemKlaimMasukan {
  return {
    budgetComponentId: item.budgetComponentId,
    description: item.description.trim(),
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
    pesananId: item.pesananId || undefined,
  }
}
