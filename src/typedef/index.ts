const typeDefs = `#graphql
  enum OrderStatus {
    PENDING
    PROCESSING
    COMPLETED
    CANCELLED
    ACCEPTED
    READY_FOR_PICKUP
  }

  enum OrderType {
    SELL
    NEW
  }

  type Order {
    id: ID!
    customerName: String!
    product: String!
    quantity: Int!
    price: Float!
    status: OrderStatus!
    type: OrderType!
    createdAt: String!
  }

  type MenuItem {
    id: ID!
    name: String!
    description: String!
    rate: Float!
    category: String!
    available: Boolean!
  }

  input CreateOrderInput {
    customerName: String!
    product: String!
    quantity: Int!
    price: Float!
    type: OrderType!
  }

  type Query {
    orders: [Order]
    ordersByStatus(status: OrderStatus!): [Order]
    ordersByType(type: OrderType!): [Order]
    ordersByOrderId(orderId: ID!): Order
    listOrderItems: [MenuItem]
  }

  type Mutation {
    # Updates status and triggers the subscription
    updateOrderStatus(id: ID!, status: OrderStatus!): Order
    # Creates a new order
    createOrder(input: CreateOrderInput!): Order
  }

  type Subscription {
    orderCreated: Order
    orderStatusUpdated(orderId: ID): Order
  }
`

export { typeDefs }
