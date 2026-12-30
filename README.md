# Zenin Pharmaceuticals — Full Stack E-Commerce Platform

Monorepo for **Zenin Pharmaceuticals** (`Your Health is our Priority...`), built with React + Vite + Tailwind CSS (`frontend/`) and Node.js + Express + Hostinger MySQL/MariaDB (`backend/`).

## Project Structure

```text
zenin-pharmaceuticals/
├── backend/        # Express.js ES Modules API, MySQL2, Auth, Razorpay, Shiprocket, Cloudinary
├── frontend/       # React.js + Vite + Tailwind CSS storefront & Admin Console
├── scripts/        # Monorepo utility scripts
├── .gitignore
├── .prettierignore
├── .prettierrc
├── package.json
└── README.md
```

## Quick Start

```bash
npm run install:all
npm run dev:backend
npm run dev:frontend
```

## Production Build & Tests

```bash
npm run build
npm test
npm start
```

See [DEPLOYMENT.md](./DEPLOYMENT.md), [INTEGRATIONS.md](./INTEGRATIONS.md), and [DATABASE_BACKUP.md](./DATABASE_BACKUP.md) for Hostinger production setup.
