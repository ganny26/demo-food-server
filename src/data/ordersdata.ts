import { Order, OrderStatus, OrderType } from '../types/'
const orders: Order[] = [
  {
    id: '1',
    customerName: 'John Smith',
    product: 'Chicken Biryani',
    quantity: 1,
    price: 14.99,
    status: OrderStatus.PENDING,
    type: OrderType.NEW,
    createdAt: '2025-12-22T10:30:00Z',
  }
]

export { orders }
