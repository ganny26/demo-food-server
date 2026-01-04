export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  ACCEPTED = 'ACCEPTED',
  CANCELLED = 'CANCELLED',
}

export enum OrderType {
  SELL = 'SELL',
  NEW = 'NEW',
}

export interface Order {
  id: string
  customerName: string
  product: string
  quantity: number
  price: number
  status: OrderStatus
  type: OrderType
  createdAt: string
}

export interface MenuItem {
  id: string
  name: string
  description: string
  rate: number
  category: string
  available: boolean
}
