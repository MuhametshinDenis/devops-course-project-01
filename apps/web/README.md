# MiniMarket Web

Start the NestJS API on `http://localhost:8000`, then run `pnpm dev` from `apps/web`. Open `http://localhost:3000`. Set `API_URL` in the Next.js environment when the API runs at a different address.

The client uses Axios and TanStack Query. Next.js forwards its `/api` requests to NestJS so the browser uses the session cookie on the frontend origin. Initialize an empty database from the sign-in screen if needed. Both roles can browse products and use the local cart. An administrator also sees controls for creating, editing, and deleting products.
