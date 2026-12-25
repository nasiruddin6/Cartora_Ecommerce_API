# Cartora E-commerce

Cartora is a multi-vendor fashion marketplace. The whole project is written in Python with
Django, as one Django project with two faces:

- **The website** (`web` app): server-rendered Django templates for customers and vendors. It
  uses session sign-in and needs no Node.js or build step.
- **The REST API** (`/api/`): Django REST Framework with JWT, for mobile apps or other clients.

Both call the same business logic (`app/cart/services.py`, `app/orders/services.py`,
`app/payments/services.py`, `app/users/otp.py`), so a rule such as stock checks or "unverified users
cannot sign in" is written once.

## Website

| Area | Pages |
| --- | --- |
| Store | `/` home (hero, categories, hot deals, new arrivals), `/shop/` with search, category, price, rating and sort filters, `/hot-deals/`, `/new-arrivals/`, `/top-products/`, `/top-rated/`, `/products/<slug>/`, `/vendors/`, `/vendors/<slug>/` |
| Sign in | `/register/` (customer or vendor), `/verify-email/` (6-digit code), `/login/`, `/forgot-password/`, `/reset-password/`, sign out (POST only) |
| Shopping | `/cart/`, `/checkout/` (home delivery or pick up, cash on delivery), `/orders/<number>/placed/`, `/wishlist/`, reviews on the product page |
| Account | `/orders/` and order detail with a progress bar and cancel, `/profile/` (details, password change that signs out other devices, delete account) |
| Vendor portal | `/vendor/apply/`, `/vendor/` dashboard (sales, lines to handle, low stock, best sellers), `/vendor/products/` (search, hidden, low stock), add and edit products with attributes, variants and photos, `/vendor/orders/` (move each line to processing, shipped, delivered), `/vendor/shop/` |
| Pages | `/about/`, `/faqs/`, `/policies/terms/`, `/policies/privacy/`, `/policies/returns/`, `/policies/cookies/`, a custom 404 |

How the website is built:
- Templates are in `app/web/templates/web/`. The stylesheet is hand-written CSS in
  `app/web/static/web/css/cartora.css`: a dark theme with the brand purple `#8a00ff`.
- Icons are inline SVG from the `{% icon %}` template tag (`app/web/templatetags/cartora.py`).
- Pages work without JavaScript. Menus use `<details>`, and the only script submits the sort
  menu when it changes.
- Every form has CSRF protection. Sign-in, sign-up, code and password forms are rate limited
  (`app/core/ratelimit.py`), and too many tries show a 429 page.
- Online card payment is not offered on the website yet, so it never shows a payment as paid.
  Cash on delivery orders stay "unpaid" until the money is collected.

## Features

- User registration with email OTP verification: a 6-digit code that expires, with resend and a
  limit on wrong tries
- JWT authentication: login, token refresh, and logout that blacklists the refresh token
- Role-based users: customer, vendor and admin. Unverified users cannot log in.
- Vendor shops that an admin approves, rejects or suspends
- Product catalog with nested categories, brands, SKU, discounts, stock and photos
- Vendor-defined product attributes (Size, Color, Material, Storage, Weight or any custom name),
  with autocomplete and duplicate checks
- Product variants with their own price and stock, for size and stock management:
  - up to 5 options and 100 variants per product
  - every variant uses the same option names
  - no duplicate combinations
  - variants that are used by orders are kept
- Cart, orders, payments, reviews and wishlist
- Orders run in database transactions: stock is taken at checkout and put back on cancellation,
  and prices and options are copied onto the order
- Extensible payments: cash on delivery, plus a sandbox card gateway whose payments succeed only
  on a signed webhook
- Reviews with a verified-purchase flag, an average rating and a star breakdown
- Storefront filters, search, sorting, optional pagination, flash sales, new arrivals, best
  sellers and facet counts
- Rate limiting (throttling) on sensitive endpoints
- One error format for every endpoint
- Auto-generated API docs (Swagger UI and ReDoc)

## Tech stack

Python 3.13 in a virtual environment (`.venv`). Every package is pinned in
[`requirements.txt`](requirements.txt):

| Package | Version | Used for |
| --- | --- | --- |
| Django | 6.1.4 | The project, the website templates, admin, sessions |
| djangorestframework | 3.18.3 | The REST API |
| djangorestframework-simplejwt / PyJWT | 5.5.1 / 2.15.1 | JWT sign-in for the API, with a token blacklist |
| drf-spectacular | 0.30.0 | OpenAPI schema, Swagger UI and ReDoc |
| psycopg[binary] | 3.3.9 | PostgreSQL driver |
| django-phonenumber-field / phonenumbers | 9.0.0 / 9.0.45 | Phone numbers on users and orders |
| pillow | 13.0.0 | Image uploads (avatars, logos, product photos) |
| python-decouple | 3.8 | Settings from `.env` |
| django-debug-toolbar | 8.0.0 | SQL and timing panel in development |

Database: PostgreSQL by default. SQLite also works with `DB_ENGINE=sqlite`. API filtering is
done by `app/core/filters.py` and `app/products/filters.py`, so no extra filter package is needed.

## API documentation

Start the server, then open:

| Documentation | URL |
| --- | --- |
| Swagger UI | http://127.0.0.1:8000/swagger/ |
| ReDoc | http://127.0.0.1:8000/redoc/ |
| OpenAPI schema | http://127.0.0.1:8000/schema/ |

To call protected endpoints in Swagger UI:
1. Log in with `POST /api/auth/login/`.
2. Click **Authorize** and paste the `access` token.

## Setup

Requirements: Python 3.13 and PostgreSQL. [uv](https://docs.astral.sh/uv/) can install Python 3.13 for you
with `uv python install 3.13`.

```bash
uv venv --python 3.13 .venv            # or: python3.13 -m venv .venv
source .venv/bin/activate
uv pip install -r requirements.txt     # or: pip install -r requirements.txt
cp .env.example .env                   # then set SECRET_KEY (see the comment in the file)
createdb cartora                       # PostgreSQL database (see below)
python manage.py migrate
python manage.py createsuperuser       # an admin account (email + password)
python manage.py seed_demo             # optional: sample shops and products
python manage.py runserver
```

Open http://127.0.0.1:8000/ for the website and http://127.0.0.1:8000/swagger/ for the API.

- `seed_demo` adds sample data, labelled as sample: 9 categories, 8 approved shops
  (`<shop-slug>@cartora.example`) and 23 products with photos and sizes. It adds no reviews or
  ratings. All sample shops share one password: a random one printed once, or the one given with
  `--vendor-password`. It only runs on a database without products.
- Emails, such as OTP codes, are printed in the terminal that runs the server. This is because
  `.env` uses the console email backend. To send real email, set an SMTP backend.

### Database

PostgreSQL is the default. Set these values in `.env`, then run `createdb cartora` and
`python manage.py migrate`:

```
DB_ENGINE=postgres
DB_NAME=cartora
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=
```

With an empty `DB_HOST`, Django connects through the local socket as your system user, so no
password is needed. To use a password, set `DB_USER`, `DB_PASSWORD` and `DB_HOST=localhost`.

For a quick try without PostgreSQL, set `DB_ENGINE=sqlite`. The database is then the file
`db.sqlite3`, which git ignores.

### Debug toolbar

With `DEBUG=True` and `DEBUG_TOOLBAR=True` (both in `.env.example`), every page shows a small
"DJDT" tab on the right. It opens the SQL queries, templates and timings of that page. Set
`DEBUG_TOOLBAR=False` to hide it. It never loads when `DEBUG` is off or during tests.

### Environment variables

Every setting is read from `.env`. [`.env.example`](.env.example) lists them all with safe
defaults.

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Django secret key (required) |
| `DEBUG`, `ALLOWED_HOSTS` | Debug mode and allowed host names |
| `DEBUG_TOOLBAR` | Shows the debug toolbar while `DEBUG` is on |
| `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | `postgres` (default) or `sqlite`, and the PostgreSQL connection |
| `EMAIL_BACKEND`, `DEFAULT_FROM_EMAIL` | How emails are sent, and the sender |
| `JWT_ACCESS_MINUTES`, `JWT_REFRESH_DAYS` | Token lifetimes (30 minutes, 7 days) |
| `OTP_EXPIRY_MINUTES`, `OTP_RESEND_SECONDS`, `OTP_MAX_ATTEMPTS` | Email code rules (10 min, 60 s, 5 tries) |
| `THROTTLE_ANON`, `THROTTLE_USER`, `THROTTLE_AUTH`, `THROTTLE_OTP`, `THROTTLE_PAYMENT` | Rate limits |
| `SHIPPING_FEE`, `FREE_SHIPPING_OVER` | Delivery fee and free-shipping threshold |
| `PAYMENT_CURRENCY` | Currency for payments (default `USD`) |
| `PAYMENT_SANDBOX_SECRET` | Turns on the sandbox gateway; the secret that signs its webhooks |

Never commit `.env`: it holds the secret key and passwords. `.gitignore` already excludes it,
along with database files (`db.sqlite3`), uploaded media and the `.venv`.

## How it works

### Sign up and sign in

1. `POST /api/auth/register/` with email, password and role (`customer` or `vendor`). The account
   starts unverified, and a 6-digit code is emailed.
2. `POST /api/auth/verify-email/` with the email and code. The response contains `access` and
   `refresh` tokens.
3. Later sign ins use `POST /api/auth/login/`. Unverified accounts get `401 Verify your email
   before signing in.`
4. Send the access token as `Authorization: Bearer <access>`. When it expires, get a new one
   from `POST /api/auth/token/refresh/`.
5. `POST /api/auth/logout/` blacklists the refresh token.

Rules for codes:
- Only a hash of each code is stored.
- A code expires after 10 minutes.
- A new code can be requested once a minute.
- After 5 wrong tries the user must ask for a new code.

Resend and password reset give the same answer whether or not the email exists, so accounts
cannot be probed. A password reset or password change signs the user out on every device.

### Vendors

1. A user who signed up as a vendor applies with `POST /api/vendor/shop/`.
2. An admin approves the shop (`POST /api/admin/vendors/{id}/approve/`) or rejects it with a
   reason. If a rejected vendor edits the shop, it goes back to review.
3. Only approved vendors can manage products.
4. A vendor only ever sees and changes their own products and order lines. Another vendor's
   product returns 404.
5. Suspending a shop hides all its products.

### Products, attributes and variants

Vendors send attributes and variants in the product body:

```json
{
  "name": "Linen Camp Shirt",
  "category": 2,
  "price": "48.00",
  "discount_percent": 10,
  "attributes_input": [{"name": "Material", "value": "Linen"}],
  "variants_input": [
    {"options": {"Size": "M", "Color": "White"}, "stock": 4},
    {"options": {"Size": "L", "Color": "White"}, "stock": 2, "price": "52.00"}
  ]
}
```

Attribute rules:
- Attribute names are shared across vendors and matched without case, so `color` and `Color`
  are one name. `GET /api/attributes/?search=co` suggests names.
- The same attribute name cannot appear twice on one product.

Variant rules:
- Each variant has 1 to 5 options, and a product has at most 100 variants.
- Every variant uses the same option names, and two variants cannot have the same combination.
- On update, `variants_input` replaces the list. Matching combinations are updated in place,
  new ones are created, and missing ones are deleted.
- A variant that an order already uses is hidden instead of deleted, so order history stays
  intact.
- A variant without a `price` uses the product's price.
- The product's discount applies to every variant.

### Cart, orders and stock

- If a product has variants, adding it to the cart requires a variant. Quantities cannot go
  above the stock.
- `POST /api/orders/checkout/` turns the cart into an order inside a database transaction:
  1. It locks the stock rows and checks every item.
  2. It takes the stock.
  3. It copies the name, SKU, options and price onto the order.
  4. It clears the cart.
  
  If any item fails, nothing changes.
- Shipping: a flat fee, free over the threshold, and free for pick up.
- Cancelling puts the stock back. It is allowed until any part of the order ships.
- Vendors move each of their order lines from pending to processing, shipped and delivered, or
  cancel it, which puts the stock back. The order's status follows its lines.

### Payments

A new order waits for payment (`pending_payment`). Start a payment with
`POST /api/payments/start/`. The methods that can be used are listed at
`GET /api/payments/providers/`:

| Method | What happens |
| --- | --- |
| `cod` (cash on delivery) | The order is confirmed, but the payment stays pending. An admin records the cash with `POST /api/payments/{id}/confirm-cash/`. |
| `sandbox` (development card gateway) | The payment stays pending until a webhook signed with `PAYMENT_SANDBOX_SECRET` arrives at `POST /api/payments/webhooks/sandbox/`. |

A payment is never marked as paid without verification. A webhook succeeds only if all of these
hold:
- the signature is correct
- the reference is known
- the amount and currency match the order

Receiving the same webhook twice is safe. Money that arrives after the order was cancelled is
flagged `refund_pending`.

To add a real gateway (Stripe, SSLCommerz…):
1. Subclass `PaymentProvider` in `app/payments/providers.py`.
2. Implement `start` and `parse_webhook`.
3. Add the subclass to `PROVIDERS`.

To finish a sandbox payment by hand, sign the exact request body:

```bash
BODY='{"reference":"<reference>","status":"succeeded","amount":"101.00","currency":"USD","transaction_id":"tx_1"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$PAYMENT_SANDBOX_SECRET" | cut -d' ' -f2)
curl -X POST http://127.0.0.1:8000/api/payments/webhooks/sandbox/ \
  -H "Content-Type: application/json" -H "X-Cartora-Signature: $SIG" -d "$BODY"
```

### Reviews and wishlist

- Each user can review a product once, with a rating from 1 to 5. Vendors cannot review their
  own products.
- `is_verified_purchase` is true when the reviewer received the product in a delivered order.
- `GET /api/products/{slug}/reviews/summary/` returns the average, the count and the star
  breakdown.
- The wishlist never holds the same product twice.

### Store filters

`GET /api/products/` accepts these query parameters:

| Parameter | Example | Meaning |
| --- | --- | --- |
| `category` | `clothing` | Category slug, including its subcategories |
| `vendor`, `brand` | `northlane-cobblers` | Vendor or brand slug |
| `min_price`, `max_price` | `20`, `100` | Price after discount |
| `min_rating` | `4` | Average rating |
| `in_stock`, `on_sale` | `true` | Stock and active discount |
| `attr` | `Color:Red` (repeatable) | Attribute or variant option |
| `search` | `linen` | Name, description, brand, vendor, category, SKU |
| `ordering` | `-sold_count` | `final_price`, `created_at`, `rating_avg`, `sold_count`, `name`, `discount_percent`; prefix `-` for descending |
| `page`, `page_size` | `1`, `20` | Paginate. Without them the full list comes back. |

Related lists:
- `/api/products/flash-sales/`: discounts with an end time, ending soonest first
- `/api/products/new-arrivals/`: products added in the last 30 days
- `/api/products/best-sellers/`: most units sold
- `/api/products/facets/`: counts for the current filters (categories, brands, vendors,
  attribute values, price range, ratings, in stock, on sale)

### Errors

Every error has the same shape:

```json
{"error": {"status": 400, "message": "Some fields are not valid.", "details": {"email": ["This field is required."]}}}
```

`details` holds field errors, or `null`. Status codes:

| Code | Meaning |
| --- | --- |
| 400 | Invalid input |
| 401 | Not signed in, or token invalid |
| 403 | Not allowed |
| 404 | Not found, or not yours |
| 429 | Rate limited; `Retry-After` says when to try again |

### Rate limits

| Scope | Default | Endpoints |
| --- | --- | --- |
| `auth` | 10/minute | Register, login, token refresh, password reset |
| `otp` | 5/minute | Verify email, resend code, reset confirm |
| `payment` | 30/minute | Payments and webhooks |
| `anon` / `user` | 200/hour / 2000/hour | Everything else |

## Endpoints

All paths start with `/api/`. 🔓 = public, 🔑 = signed in, 🏪 = approved vendor, 🛡 = admin.

| Method and path | Who | What it does |
| --- | --- | --- |
| `POST auth/register/` | 🔓 | Create an account, email a code |
| `POST auth/verify-email/` | 🔓 | Confirm the code, get tokens |
| `POST auth/resend-code/` | 🔓 | Send a new code (verify or reset) |
| `POST auth/login/` | 🔓 | Get access and refresh tokens |
| `POST auth/token/refresh/` | 🔓 | New access token |
| `POST auth/logout/` | 🔑 | Blacklist the refresh token |
| `POST auth/password-reset/`, `auth/password-reset/confirm/` | 🔓 | Reset a password by email code |
| `GET PATCH DELETE account/me/` | 🔑 | My profile; delete deactivates the account |
| `POST account/change-password/` | 🔑 | Change password |
| `GET vendors/`, `vendors/{slug}/` | 🔓 | Approved shops |
| `GET POST PATCH vendor/shop/` | 🔑 vendor | Apply for and edit my shop |
| `GET admin/vendors/`, `POST admin/vendors/{id}/approve/ reject/ suspend/` | 🛡 | Review shops |
| `GET categories/`, `categories/tree/`, `categories/{slug}/` | 🔓 | Categories with product counts (🛡 to change) |
| `GET brands/` | 🔓 | Brands (🛡 to change) |
| `GET attributes/?search=` | 🔓 | Attribute name autocomplete |
| `GET products/`, `products/{slug}/` | 🔓 | Browse products, product details |
| `GET products/flash-sales/ new-arrivals/ best-sellers/ facets/` | 🔓 | Store lists and facet counts |
| `GET POST PATCH DELETE vendor/products/` | 🏪 | My products |
| `POST vendor/products/{id}/images/`, `DELETE vendor/products/{id}/images/{image_id}/` | 🏪 | Product photos (max 8, 5 MB each) |
| `GET POST products/{slug}/reviews/`, `GET products/{slug}/reviews/summary/` | 🔓 read, 🔑 write | Reviews |
| `GET PATCH DELETE reviews/{id}/` | 🔑 | My reviews |
| `GET DELETE cart/`, `POST cart/items/`, `PATCH DELETE cart/items/{id}/` | 🔑 | Cart |
| `POST orders/checkout/`, `GET orders/`, `GET orders/{number}/`, `POST orders/{number}/cancel/` | 🔑 | Orders |
| `GET PATCH vendor/order-items/` | 🏪 | Order lines for my products, status updates |
| `GET admin/orders/` | 🛡 | All orders |
| `GET payments/providers/` | 🔓 | Payment methods |
| `POST payments/start/`, `GET payments/` | 🔑 | Pay for an order, my payments |
| `POST payments/webhooks/{provider}/` | 🔓 signed | Provider results |
| `POST payments/{id}/confirm-cash/`, `payments/{id}/refund/` | 🛡 | Record cash collected, record a refund |
| `GET POST wishlist/`, `DELETE wishlist/{product_id}/` | 🔑 | Wishlist |
| `GET health/` | 🔓 | API and database status |

The Django admin is at `/admin/`.

## Tests

```bash
python manage.py test                       # PostgreSQL
DB_ENGINE=sqlite python manage.py test      # SQLite
```

There are 139 tests. They cover:
- auth, OTP and throttling
- vendor approval and vendor isolation
- variant rules and variant sync
- store filters and facets
- cart, checkout and stock
- payments and webhook verification
- reviews and wishlist
- the docs pages
- the website: every public page, sign-up with the email code, unverified sign-in, password
  reset, rate limits, CSRF, cart and variant rules, cash on delivery checkout, cancellation,
  wishlist, reviews, and the vendor portal (approval, product form with variants and photos,
  other vendors' products, order steps)

## Project layout

```
Cartora-Ecommerce-API/
├── Cartora/         ← project package: settings, root URLs (docs at /swagger/, /redoc/, /schema/)
├── app/             ← every Django app
│   ├── core/        ← error format, filters, optional pagination, permissions, rate limits, health check, seed_demo, test helpers
│   ├── users/       ← user model, email codes (otp.py), auth and account endpoints
│   ├── vendors/     ← shops and admin approval
│   ├── products/    ← categories, brands, attributes, products, variants (services.py), store queries (selectors.py, filters.py)
│   ├── cart/        ← cart, cart items and add-to-cart rules (services.py)
│   ├── orders/      ← orders, checkout, cancellation and vendor status updates (services.py)
│   ├── payments/    ← payments, providers (providers.py) and webhook handling (services.py)
│   ├── reviews/     ← reviews and rating summary
│   ├── wishlist/    ← saved products
│   └── web/         ← the website: views/ (store, auth, shop, account, vendor, pages), forms, templates, static CSS and images
├── manage.py
├── requirements.txt ← pinned packages
├── .env.example     ← every setting, with safe defaults (copy to .env)
└── README.md
```

Each app keeps its tests in `app/<name>/tests/`. Each app's config keeps its short label
(`users`, `products` and so on), so database tables and model references such as
`users.User` use the short names.
