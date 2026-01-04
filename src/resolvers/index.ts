import { create } from 'domain'
import { PubSub } from 'graphql-subscriptions'
import { Order, OrderStatus, OrderType, MenuItem } from '../types'
import { orders } from '../data/ordersdata'
import { menuItems } from '../data/menudata'
import { RedisPubSub } from 'graphql-redis-subscriptions'
import Redis from 'ioredis'
const options = {
  host: 'localhost',
  port: 6379,
  retryStrategy: (times: number) => {
    // reconnect after
    return Math.min(times * 50, 2000)
  },
}
const pubsub = new RedisPubSub({
  publisher: new Redis(options),
  subscriber: new Redis(options),
})

export interface CreateOrderInput {
  customerName: string
  product: string
  quantity: number
  price: number
  type: OrderType
}

export interface OrderByTypeInput {
  type: OrderType
}

interface UpdateOrderStatusArgs {
  id: string
  status: OrderStatus
}

const resolvers = {
  Query: {
    orders: (): Order[] => orders,
    ordersByStatus: (_: any, { status }: { status: OrderStatus }): Order[] => {
      return orders.filter((order) => order.status === status)
    },
    ordersByType: (_: any, { type }: OrderByTypeInput): Order[] => {
      return orders.filter((order) => order.type === type)
    },
    ordersByOrderId: (_: any, { orderId }: { orderId: string }): Order | undefined => {
      return orders.find((order) => order.id === orderId)
    },
    listOrderItems: (): MenuItem[] => menuItems,
  },
  Mutation: {
    createOrder: (_: any, { input }: { input: CreateOrderInput }): Order => {
      const newOrder: Order = {
        id: (orders.length + 1).toString(),
        customerName: input.customerName,
        product: input.product,
        quantity: input.quantity,
        price: input.price,
        status: OrderStatus.PENDING,
        type: input.type,
        createdAt: new Date().toISOString(),
      }
      orders.push(newOrder)

      // Publish the new order to the 'ORDER_CREATED' channel
      pubsub.publish('ORDER_CREATED', { orderCreated: newOrder })

      return newOrder
    },
    updateOrderStatus: (_: any, { id, status }: UpdateOrderStatusArgs): Order => {
      const order = orders.find((o) => o.id === id)
      if (order) {
        order.status = status
        // Publish the update to the 'ORDER_STATUS_UPDATED' channel
        pubsub.publish('ORDER_STATUS_UPDATED', { orderStatusUpdated: order })
        return order
      }
      throw new Error('Order not found')
    },
  },
  Subscription: {
    orderCreated: {
      subscribe: () => pubsub.asyncIterator(['ORDER_CREATED']),
    },
    orderStatusUpdated: {
      // Listen for updates on the channel with optional filtering by orderId
      subscribe: (_: any, { orderId }: { orderId?: string }) => {
        return pubsub.asyncIterator(['ORDER_STATUS_UPDATED'])
      },
      resolve: (payload: any, { orderId }: { orderId?: string }) => {
        // If orderId is provided, filter the updates
        if (orderId && payload.orderStatusUpdated.id !== orderId) {
          return null
        }
        return payload.orderStatusUpdated
      },
    },
  },
}

export { resolvers }
