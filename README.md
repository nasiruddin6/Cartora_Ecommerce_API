# Cartora E-commerce

Cartora is a multi-vendor e-commerce platform. This repository holds both parts of the project:

| Part | Stack | Folder | Status |
| --- | --- | --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router | [`frontend/`](frontend/) | Customer storefront, product details, custom designs, messages, profile, wallet, cart, checkout and auth screens done, on sample data |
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

The customer side of the Figma designs, built for desktop, tablet and mobile. The vendor side comes next.

**Navbar**

- Logo: "Cartora", links to `/`
- Links: Vendors (`/vendors`), Showroom (`/showroom`)
- Icons: wishlist and cart (with item counts), messages, custom designs and profile
- Auth actions: Sign Up (`/register`), Sign In (`/login`)
- A hamburger menu below 1024px

**Homepage** (`/`)

- Search and category filters. The filter is kept in the URL, for example `/?category=shoes` or `/?q=jacket`.
- Highlights carousel, promo banners, category strip, Hot Deals and Top Rated sections
- Support chat window, also opened from the footer

**Vendors and showrooms**

| Route | Page |
| --- | --- |
| `/vendors` | All vendors, with search |
| `/top-vendors` | Vendors ranked by the rating of their products |
| `/vendors/:slug` | One vendor and their showrooms |
| `/showroom` | All showrooms, with search and city and category filters |
| `/showroom/:slug` | One showroom and its products |

**Product lists and help pages**

| Route | Page |
| --- | --- |
| `/hot-deals` | Discounted products, biggest discount first |
| `/new-arrivals` | Newest products first |
| `/top-products` | Most reviewed products |
| `/top-rated` | Highest rated products |
| `/discounts` | Claim the `CARTORA10` coupon and copy it |
| `/faqs` | Frequently asked questions |

Each product list has its own search and category filter, kept in the URL (for example
`/hot-deals?category=shoes`).

**Product details and custom designs**

| Route | Page |
| --- | --- |
| `/products/:slug` | Product details: sizes, quantity, size guide, add to cart, wishlist or an event |
| `/products/:slug/reviews` | Reviews of one product |
| `/products/:slug/custom-design` | Custom design request: design image, notes and measurements. Add `?mix=1` to combine products by the same vendor |
| `/custom-designs` | The shopper's design requests with their status. An approved request can be ordered at the quoted price |
| `/messages`, `/messages/:slug` | Conversations with vendors, with design image upload |

Each size of a product is its own cart item, and the cart never holds more units than are in
stock. Messages last until the page reloads and are not sent to vendors. Design requests are
saved in the browser. The approved and cancelled requests, the events and the reviews are samples.

**Profile, wallet and settings**

| Route | Page |
| --- | --- |
| `/profile`, `/profile/edit` | Profile info, and editing it with a profile photo |
| `/events` | The shopper's events and the products added to each |
| `/settings`, `/settings/password` | Settings, change password and delete account |
| `/wallet`, `/wallet/withdraw` | Balance, history, add money and withdraw requests |
| `/payment-methods`, `/payment-methods/add` | Saved cards, add or delete a card |
| `/terms`, `/privacy`, `/return-policy` | Policy pages (draft text) |

The profile and saved cards are kept in the browser. A saved card keeps only its brand, last 4
digits and expiry: the full number and CVC are never stored. Adding money, withdrawing, changing
the password, logging out and deleting the account are not connected yet, and the pages say so.
The wallet balance and history are samples.

**Wishlist, cart and checkout**

| Route | Page |
| --- | --- |
| `/wishlist` | Saved products with their stock status |
| `/cart` | Quantities, subtotals and checkout for one item or the whole cart |
| `/checkout` | Delivery or pick up, address form, coupon and driver tip |
| `/order-placed` | Order confirmation |

The cart and wishlist are saved in the browser (`localStorage`). Checkout is a demo: no order is
stored and no payment is taken. The sample coupon is `CARTORA10`.

**Auth screens**

| Route | Screen |
| --- | --- |
| `/login` | Sign in |
| `/register` | Sign up as a customer or vendor |
| `/verify-email`, `/verify-phone` | Code verification after sign up |
| `/forgot-password` | Request a password reset |
| `/forgot-password/verify` | Enter the reset code |
| `/reset-password` | Create a new password |

The forms validate input in the browser, but no API is connected yet: no account is created and
any complete code is accepted. Products, prices, ratings, vendors and showrooms are sample data,
and support messages are not sent. The About, Careers and Cookie pages are not built yet and show "This page is coming soon."

## Planned backend

Its route paths already follow the planned Django apps:

| Django app | Purpose | Frontend route |
| --- | --- | --- |
| `users` | Registration, email OTP, JWT login, profiles | `/register`, `/login`, `/profile`, `/settings` |
| `vendors` | Vendor stores and approval | `/vendors` |
| `products` | Categories, products, attributes, variants | `/showroom`, `/products/:slug` |
| `wishlist` | Saved products | `/wishlist` |
| `cart` | Shopping cart | `/cart` |
| `orders`, `payments` | Orders and payments | `/checkout`, `/order-placed` |
| `reviews` | Reviews and ratings | `/products/:slug/reviews` |
| `messages`, `custom designs` | Vendor chat and custom design requests | `/messages`, `/custom-designs` |
| `wallet`, `payouts` | Wallet balance, top-ups, withdrawals and saved cards | `/wallet`, `/payment-methods` |

## Secrets

Never commit `.env` files, database files, secret keys or passwords. `.gitignore` already
excludes them. Share configuration through an `.env.example` file instead.
