# Cartora E-commerce

Cartora is a multi-vendor e-commerce platform. This repository holds both parts of the project:

| Part | Stack | Folder | Status |
| --- | --- | --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router | [`frontend/`](frontend/) | Navbar done |
| Backend | Django REST Framework, PostgreSQL, JWT | `backend/` (not created yet) | Planned |

## Repository layout

```
Cartora-Ecommerce-API/
├── README.md        ← this file: project overview
├── .gitignore       ← ignore rules for the whole repo (Node + Python)
└── frontend/        ← React + Vite app (see frontend/README.md)
```

The Django backend will be added later as `backend/`, next to `frontend/`.

## Quick start (frontend)

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
cd frontend
npm install      # install dependencies (first time only)
npm run dev      # start the dev server
```

Open the URL Vite prints, normally http://localhost:5173.

All frontend commands, the folder structure and how to change the navbar are in
[`frontend/README.md`](frontend/README.md).

## What is built so far

**Navbar only.** It is built from the Figma design and works on desktop, tablet and mobile.

- Logo: "Cartora", links to `/`
- Links: Vendors (`/vendors`), Showroom (`/showroom`)
- Auth actions: Sign Up (`/register`), Sign In (`/login`)
- Mobile: a hamburger menu below 768px

Pages, the backend and API calls are not built yet. Every route renders only the navbar for now.

## Planned backend

Its route paths already follow the planned Django apps:

| Django app | Purpose | Frontend route |
| --- | --- | --- |
| `users` | Registration, email OTP, JWT login, profiles | `/register`, `/login` |
| `vendors` | Vendor stores and approval | `/vendors` |
| `products` | Categories, products, attributes, variants | `/showroom` |
| `cart`, `orders`, `payments`, `reviews`, `wishlist` | Shopping flow | Not added yet |

## Secrets

Never commit `.env` files, database files, secret keys or passwords. `.gitignore` already
excludes them. Share configuration through an `.env.example` file instead.
