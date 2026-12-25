# Cartora E-commerce

Cartora is a multi-vendor e-commerce platform. The project is now written fully in Python and
Django: one Django project in [`backend/`](backend/) serves both the website and the REST API.

| Part | Stack | Folder | Status |
| --- | --- | --- | --- |
| Website | Django 6.1 templates, hand-written CSS, session sign-in | [`backend/web/`](backend/web/) | Store, product pages, vendors, sign-up with email code, cart, cash on delivery checkout, orders, wishlist, reviews, profile and the vendor portal work on real data |
| REST API | Django REST Framework, JWT, drf-spectacular | [`backend/`](backend/) | Done and tested: auth with email OTP, vendors, products with variants, cart, orders, payments, reviews, wishlist, API docs |
| Old frontend | React 19, Vite, Tailwind CSS v4 | [`frontend/`](frontend/) | The first prototype, on sample data. It is being replaced by the Django website and is kept only as a design reference until every page is moved. |

## Quick start

Requirements: Python 3.13 and PostgreSQL. Full steps are in
[`backend/README.md`](backend/README.md).

```bash
cd backend
uv venv --python 3.13 .venv && source .venv/bin/activate   # or: python3.13 -m venv .venv
uv pip install -r requirements.txt                         # or: pip install -r requirements.txt
cp .env.example .env                                       # then set SECRET_KEY
createdb cartora
python manage.py migrate
python manage.py seed_demo                                 # optional sample shops and products
python manage.py runserver
```

Open http://127.0.0.1:8000/ for the website and http://127.0.0.1:8000/swagger/ for the API.

## Repository layout

```
Cartora-Ecommerce-API/
├── README.md        ← this file: project overview
├── .gitignore       ← ignore rules for the whole repo (Node + Python)
├── backend/         ← the Django project: website (web/) and REST API (see backend/README.md)
└── frontend/        ← old React prototype, kept as a design reference
```

## Old React prototype

The sections below describe the first React prototype. It runs on sample data only.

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
saved in the browser. The approved and cancelled requests and the reviews are samples.

**Customer dashboard**

| Route | Page |
| --- | --- |
| `/dashboard` | Orders and Returns tabs. Leave a review or reward the driver |
| `/dashboard/orders/:id` | One order item: buy again, request a return, or follow up a return |
| `/dashboard/orders/:id/return` | Return request with photos, reason and pickup address |
| `/deliveries`, `/deliveries/new` | Delivery requests to send products to someone else |

Orders placed at checkout are saved in the browser and show up here, one row per item, since
each vendor ships separately. Only the backend will move an order forward (ready, picked up,
completed), so rows marked "Sample" show those states. Reviews, rewards, reports and delivery
requests are not sent anywhere yet, and the pages say so.

**Events**

| Route | Page |
| --- | --- |
| `/events` | Created and Invitations tabs |
| `/events/new`, `/events/:id/edit` | Create or edit an event: title, date and time, address, who buys, description |
| `/events/:id` | The designs picked for an event |
| `/events/:id/explore` | Search the catalogue and add designs to an event |
| `/events/:id/products/:slug` | One event design: check out, or send your size to the host |
| `/events/:id/sizes/:slug` | The host sets each guest's size and adds them all to the cart |
| `/events/:id/invite`, `/events/:id/invites` | Invite friends by email, and the guest list with order status |

An event is bought one of two ways. With "By Creator" the host collects every guest's size and
orders for everyone. With "By Participants" each guest checks out their own outfit. Events are
saved in the browser. Invitation emails are not sent and guest sizes do not reach the host yet,
and the pages say so. Events marked "Sample" show how it works, including the invitations.

**Careers**

| Route | Page |
| --- | --- |
| `/careers` | Open roles with search and location and workplace filters |
| `/careers/:slug` | Role details, salary, deadline and similar roles |
| `/careers/:slug/apply` | Application: personal info, CV, work experience, education, certificates, skills, languages and references |

The roles are samples. Applications are checked in the browser but not sent anywhere yet, and the
page says so. A CV must be a PDF, DOC or DOCX up to 5 MB; it stays on the applicant's device.
Closed roles stay listed but cannot be applied to.

**Vendor area**

| Route | Page |
| --- | --- |
| `/vendor` | Shop dashboard: pending and completed orders, total sales, products, recent orders and products |
| `/vendor/messages`, `/vendor/messages/:id` | Conversations with customers |
| `/vendor/orders` | Order history with Orders and Returns tabs, status filter, search and pages of 10 |
| `/vendor/orders/:id` | One order: each item, the total, customer details, status and a chat button |
| `/vendor/returns/:id` | One return: accept, or decline with a reason; mark as received; report a problem |
| `/vendor/custom-requests` | Custom design requests: accept with a price per piece, or decline with a reason |
| `/vendor/custom-requests/:id` | One custom request with the design details and the customer |
| `/vendor/products` | The shop's products with stock, hidden and discount filters, search and pages of 12 |
| `/vendor/products/new` | Add a product: details, up to 6 photos, sizes, discount, mix and custom design options |
| `/vendor/products/:id` | One product: photos, price, sizes, stock and details; hide, show, delete or edit it |
| `/vendor/products/:id/edit` | Edit a product with the same form |
| `/vendor/analytics` | Units sold, order value, orders and returns for all time, 30 or 7 days, and the most selling products |
| `/vendor/analytics/:id` | One product's sales: total sold, order value, returns, sold by size and recent sales |
| `/vendor/notifications` | New orders, return and custom design requests, customer messages and stock alerts, with read state |
| `/vendor/profile` | Owner photo, personal information (edited in a dialog), and My Showrooms |
| `/vendor/showrooms/:id` | One showroom: business logo, name, categories, address and weekly hours, each edited in a dialog |
| `/vendor/showrooms/new` | Add a showroom with its logo, categories, address and hours |
| `/vendor/wallet` | Balance and history worked out from delivered orders minus refunds, with payment method and withdraw |
| `/vendor/wallet/withdraw`, `/vendor/payment-methods`, `/vendor/payment-methods/add` | Withdraw request and the vendor's own saved cards |
| `/vendor/settings`, `/vendor/settings/password` | Settings and change password |
| `/vendor/terms`, `/vendor/privacy`, `/vendor/return-policy`, `/vendor/cookies` | The policies, inside the vendor area |

The vendor area has its own navbar and shop navigation. Vendor sign in is not connected yet, so it
previews the sample shop Northlane Cobblers (its products come from the catalogue) and says so at
the top. A vendor can move an order forward but never back: placed, processing, ready for pickup.
After that the driver takes over (driver accepted, picked up, delivered), and only a customer pickup
can be marked as collected by the vendor. Returns go requested, accepted, received; a declined
return or request keeps its reason. Changes are saved in the browser. Orders, returns, requests,
customers and messages are samples; replies, prices and problem reports are not sent to anyone yet.
Products start from the sample shop's catalogue items. Added, edited, hidden and deleted products
are saved in this browser only (new photos are shrunk to fit) and do not change the storefront until
the products API is connected. Analytics are worked out from the orders: every order placed counts as a sale,
and items returned for a refund are taken off. Notifications are built from the shop's own orders, requests,
messages and stock, and the bell in the vendor navbar shows how many are unread. Payment and account
notices from Cartora (payouts, ID checks) need the backend, so none are shown yet.
The settings, password, policy, withdraw and card pages are shared with the shopper side: inside the
vendor area they use the vendor's own links, cards and wallet. As on the shopper side, only a card's
brand, last 4 digits and expiry are kept, and withdrawals, password changes and account deletion say
plainly that they are not connected yet.

**Notifications**

| Route | Page |
| --- | --- |
| `/notifications` | Updates on orders, returns, custom design requests and event invitations |

Notifications are built from the orders, design requests and events saved in the browser, so they
never claim something that did not happen (no "payment successful" while payments are not
connected). Read and unread state is saved in the browser, and the navbar bell shows the unread
count.

**Profile, wallet and settings**

| Route | Page |
| --- | --- |
| `/profile`, `/profile/edit` | Profile info, and editing it with a profile photo |
| `/settings`, `/settings/password` | Settings, change password and delete account |
| `/wallet`, `/wallet/withdraw` | Balance, history, add money and withdraw requests |
| `/payment-methods`, `/payment-methods/add` | Saved cards, add or delete a card |
| `/terms`, `/privacy`, `/return-policy`, `/cookies` | Policy pages (draft text). The Cookie Policy lists what is kept in the browser |
| `/about` | About Cartora: how it works, what it cares about, and how to sell on it |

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

The cart and wishlist are saved in the browser (`localStorage`). Checkout saves the order in the
browser so it shows up in the dashboard. No payment is taken. The sample coupon is `CARTORA10`.

**Auth screens**

| Route | Screen |
| --- | --- |
| `/login` | Sign in |
| `/register` | Sign up as a customer or vendor |
| `/verify-email`, `/verify-phone` | Code verification after sign up |
| `/forgot-password` | Request a password reset |
| `/forgot-password/verify` | Enter the reset code |
| `/reset-password` | Create a new password |
| `/vendor/apply` | Vendor sign up, after the phone is verified: NID photo, showroom name, category, address, weekly hours, then a selfie |

Choosing "Vendor" on the sign up form adds an optional referral code and a note that vendor
accounts need admin approval. Between screens only the role, email and referral code are kept
(in `sessionStorage`), never the password. The selfie uses the device camera, or a chosen photo
when there is no camera. The application is not sent to admins yet, and the last screen says so.

The forms validate input in the browser, but no API is connected yet: no account is created and
any complete code is accepted. Products, prices, ratings, vendors and showrooms are sample data,
and support messages are not sent.

## Backend

The Django project lives in [`backend/`](backend/). Its full documentation is in
[`backend/README.md`](backend/README.md): the website pages, setup, environment variables,
every API endpoint, the payment flow and tests.

### Features

- User registration with email OTP verification (6-digit code, expiry, resend, attempt limit)
- JWT authentication (login, token refresh, logout with token blacklist)
- Role-based users (customer, vendor, admin); unverified users cannot log in
- Vendor shops with admin approval
- Product catalog with nested categories, brands, discounts and size/stock management through
  variants
- Vendor-defined product attributes (Size, Color, Material, Storage, Weight or any custom name)
- Cart, orders (transactions, stock taken and restored, price snapshots), payments (cash on
  delivery and a signed-webhook sandbox gateway), reviews (verified purchase, star breakdown)
  and wishlist
- Storefront filters, sorting, optional pagination, flash sales, new arrivals, best sellers and
  facets
- Rate limiting (throttling) on sensitive endpoints
- Auto-generated API docs (Swagger UI and ReDoc)

### Tech stack

Python 3.13 in a virtual environment, with these pinned packages:

| Package | Version |
| --- | --- |
| Django | 6.1.4 |
| djangorestframework | 3.18.3 |
| djangorestframework-simplejwt / PyJWT | 5.5.1 / 2.15.1 |
| drf-spectacular | 0.30.0 |
| psycopg[binary] | 3.3.9 |
| django-phonenumber-field / phonenumbers | 9.0.0 / 9.0.45 |
| pillow | 13.0.0 |
| python-decouple | 3.8 |
| django-debug-toolbar | 8.0.0 |

PostgreSQL is the default database; SQLite works with `DB_ENGINE=sqlite`.

### API documentation

| Documentation | URL |
| --- | --- |
| Swagger UI | http://127.0.0.1:8000/swagger/ |
| ReDoc | http://127.0.0.1:8000/redoc/ |
| OpenAPI schema | http://127.0.0.1:8000/schema/ |

Run the tests with `python manage.py test` (139 tests, website and API).

### How the old frontend maps to the Django apps

The React route paths follow the Django apps:

| Django app | Purpose | Frontend route |
| --- | --- | --- |
| `users` | Registration, email OTP, JWT login, profiles | `/register`, `/login`, `/profile`, `/settings` |
| `vendors` | Vendor stores and approval | `/vendors` |
| `products` | Categories, products, attributes, variants | `/showroom`, `/products/:slug` |
| `wishlist` | Saved products | `/wishlist` |
| `cart` | Shopping cart | `/cart` |
| `orders`, `payments` | Orders, order status and payments (returns and delivery requests are not in the API yet) | `/checkout`, `/order-placed`, `/dashboard`, `/deliveries` |
| `reviews` | Reviews and ratings | `/products/:slug/reviews` |
| not built yet | Vendor chat and custom design requests | `/messages`, `/custom-designs` |
| not built yet | Wallet balance, top-ups, withdrawals and saved cards | `/wallet`, `/payment-methods` |

## Secrets

Never commit `.env` files, database files, secret keys or passwords. `.gitignore` already
excludes them. Share configuration through an `.env.example` file instead.
