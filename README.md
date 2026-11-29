# Chanvi Farms

Online store for Chanvi Farms: organic vegetables, fruits, groceries and organic tiffins from our rooftop kitchen in HSR Layout, Bengaluru.

| Folder | What it is | Tech |
|---|---|---|
| `frontend/` | Customer website | React + Vite |
| `admin/` | Admin panel (products, orders, tiffins) | React + Vite |
| `backend/` | REST API | Node.js, Express, MongoDB |

## Run locally

Requires Node.js 18+ and a MongoDB database (for example MongoDB Atlas).

1. **Install dependencies**

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ../admin && npm install
   ```

2. **Set up environment files**: copy each `.env.example` to `.env` and fill in your values.

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   cp admin/.env.example admin/.env
   ```

   Create an admin login hash with `npm run hash-admin-password -- "your password"` (inside `backend/`) and put it in `ADMIN_ACCOUNTS`.

3. **Start the apps** (three terminals)

   ```bash
   cd backend && npm start      # API on http://localhost:4000
   cd frontend && npm run dev   # site on http://localhost:5173
   cd admin && npm run dev      # admin on http://localhost:5174/admin/
   ```

   With all three running, the admin panel is also available at http://localhost:5173/admin.

## Live links

- Customer site: https://food-delivery-frontend-ok8k.onrender.com/
- Admin panel: https://food-delivery-admin-pzew.onrender.com/

## Contact

Chanvi Farms, Rooftop, HSR Layout, 22nd Main Road, Bengaluru - 560102
Phone: +91 7204346497 · WhatsApp: +91 9900088164 · chanvifarms9@gmail.com
