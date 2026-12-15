# ShopEase E-Commerce Application

A starter full-stack store using HTML, CSS, JavaScript, Node.js, Express and MongoDB/Mongoose.

## Requirements
- Node.js (LTS)
- MongoDB local service or MongoDB Atlas
- VS Code and Live Server extension

## Setup
1. Open a terminal in `backend`.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MONGO_URI` and a long random `JWT_SECRET` in `.env`.
5. Start the API using `npm run dev`.
6. In another terminal, create an admin account:
   - Add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) to `.env`.
   - Run `node createAdmin.js`.
7. Serve the `frontend` folder using VS Code Live Server (usually `http://127.0.0.1:5500`).

If Live Server uses another port/origin, set `FRONTEND_ORIGIN` in `.env` to that exact origin and restart the backend.

## Main API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (admin)
- `PUT /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin)
- `POST /api/orders` (authenticated customer)
- `GET /api/orders/myorders` (authenticated customer)
- `GET /api/orders/all` (admin)
- `PUT /api/orders/:id/status` (admin)

## Notes
- Registration always creates a regular user. Admin creation is a separate local script.
- Checkout recalculates prices and checks stock on the server.
- This is an educational starter, not production-ready. Add rate limiting, stronger validation, secure session handling, payment integration, image uploads and robust transactional inventory handling before deployment.
- `.env` is intentionally not included. Never commit secrets.

## Add the starter product collection
1. Make sure `backend/.env` contains your working `MONGO_URI` and `JWT_SECRET`.
2. Open a PowerShell terminal in the `backend` folder.
3. Run `npm.cmd run seed` (or `npm run seed` in a terminal where npm scripts are enabled).
4. The script adds or updates 16 sample products across Electronics, Fashion, Home & Kitchen, and Beauty. It matches by product name, so rerunning it will not create duplicate copies of these seed products.
5. Start the backend with `npm.cmd run dev`, then refresh the frontend Live Server page.

Product photos are loaded from Unsplash image URLs, so an internet connection is required to display them. Prices and stock values are sample catalogue data; adjust them in the admin dashboard before treating them as real offers.
