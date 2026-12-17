# Apollo Server Integration for Express v4

## **Introduction**

This package integrates Apollo Server v6 with version 4 of the Express web framework, by exporting a middleware that executes GraphQL operations.

It is the middleware that was exported at `@apollo/server/express4` from the core `@apollo/server` v4 package; Apollo Server v5 and later have no built-in support for Express, so that we can also provide an integration with Express v5 (`@as-integrations/express5`).

## **Requirements**

- **[Node.js v22.18](https://nodejs.org/)** or later. This package follows the same [Node.js support policy](https://www.apollographql.com/docs/apollo-server/previous-versions) as Apollo Server: it is supported only on versions of Node.js in Active or Maintenance LTS, and when a major version of Node.js reaches end-of-life, a minor release of this package may drop support for it.
- **[Express v4](https://expressjs.com/)**; this package does *not* support Express v5
- **[Apollo Server v6](https://www.apollographql.com/docs/apollo-server/)**; use v1 of this package with Apollo Server v4 or v5

## **Installation**

```bash
npm install @apollo/server graphql express@4 @as-integrations/express4 cors
```

## **Usage**

Set up [Express](https://expressjs.com/) & [Apollo Server](https://www.apollographql.com/docs/apollo-server/) like you usually would, and then connect the two by using the `expressMiddleware` middleware:

```typescript
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import express from 'express';
import http from 'http';
import cors from 'cors';
import { typeDefs, resolvers } from './schema';

interface MyContext {
  token?: string;
}

// Required logic for integrating with Express
const app = express();
// Our httpServer handles incoming requests to our Express app.
// Below, we tell Apollo Server to "drain" this httpServer,
// enabling our servers to shut down gracefully.
const httpServer = http.createServer(app);

const server = new ApolloServer<MyContext>({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});
// Ensure we wait for our server to start
await server.start();

// Set up our Express middleware to handle CORS, body parsing,
// and our expressMiddleware function.
app.use(
  '/',
  cors<cors.CorsRequest>(),
  express.json(),
  // expressMiddleware accepts the same arguments:
  // an Apollo Server instance and optional configuration options
  expressMiddleware(server, {
    context: async ({ req }) => ({ token: req.headers.token }),
  }),
);

await new Promise<void>((resolve) =>
  httpServer.listen({ port: 4000 }, resolve),
);
console.log(`🚀 Server ready at http://localhost:4000/`);
```

Note: **You must call and await `server.start()` before using the integration.**
