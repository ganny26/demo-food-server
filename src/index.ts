import { ApolloServer } from '@apollo/server'
import { startStandaloneServer } from '@apollo/server/standalone'
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer'
import {
  ApolloServerPluginLandingPageLocalDefault,
  ApolloServerPluginLandingPageProductionDefault,
} from '@apollo/server/plugin/landingPage/default'
import { expressMiddleware } from '@as-integrations/express5'
import { makeExecutableSchema } from '@graphql-tools/schema'
import express from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'
import { WebSocketServer } from 'ws'
import { useServer } from 'graphql-ws/use/ws'
import { typeDefs } from './typedef'
import { resolvers } from './resolvers'
import { createServer } from 'http'

const schema = makeExecutableSchema({ typeDefs, resolvers })
const app = express()
const httpServer = createServer(app)

// Create our WebSocket server using the HTTP server we just set up.
const wsServer = new WebSocketServer({
  server: httpServer,
  path: '/graphql',
})

// Save the returned server's info so we can shutdown this server later
const serverCleanup = useServer({ schema }, wsServer)
// Setup Apollo Server
const server = new ApolloServer({
  schema,
  plugins: [
    // Proper shutdown for the HTTP server.
    ApolloServerPluginDrainHttpServer({ httpServer }),
    process.env.NODE_ENV === 'production'
      ? ApolloServerPluginLandingPageProductionDefault()
      : ApolloServerPluginLandingPageLocalDefault(),
    // Proper shutdown for the WebSocket server.
    {
      async serverWillStart() {
        return {
          async drainServer() {
            await serverCleanup.dispose()
          },
        }
      },
    },
  ],
})

async function startServer() {
  await server.start()
  app.use(
    '/graphql',
    cors({
      origin: '*',
      credentials: true,
    }),
    express.json(),
    expressMiddleware(server)
  )
  const PORT = 4000
  httpServer.listen(PORT, () => {
    console.log(`🚀  Server ready at: http://localhost:${PORT}/graphql`)
    console.log(`🚀  Subscriptions ready at: ws://localhost:${PORT}/graphql`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start server:', error)
})
