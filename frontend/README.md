# Cartora Frontend

React + Vite frontend for Cartora E-commerce. For the project overview, see the
[root README](../README.md).

## Tech stack

| Tool | Used for |
| --- | --- |
| React 19 | UI components |
| Vite | Dev server and production build |
| Tailwind CSS v4 | Styling (via the `@tailwindcss/vite` plugin, no `tailwind.config.js`) |
| React Router | Client-side routes |
| Lucide React | Icons (menu, close, arrow) |
| Oxlint | Linting |

## Commands

Run every command inside the `frontend/` folder.

| Command | What it does |
| --- | --- |
| `npm install` | Installs dependencies. Run it once after cloning. |
| `npm run dev` | Starts the dev server with hot reload at http://localhost:5173 |
| `npm run build` | Creates a production build in `dist/` |
| `npm run preview` | Serves the `dist/` build locally to check it |
| `npm run lint` | Checks the code with Oxlint |

## Folder structure

```
frontend/
├── index.html                  ← page title and Google Fonts (Poppins, Cormorant Garamond, Playfair Display)
├── vite.config.js              ← Vite plugins: React + Tailwind
├── package.json                ← dependencies and npm scripts
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                ← entry point, mounts <App />
    ├── App.jsx                 ← router setup: which URL shows which page
    ├── index.css               ← Tailwind import + theme colors and fonts
    ├── routes/
    │   └── paths.js            ← every URL path in one place
    ├── layouts/
    │   ├── RootLayout.jsx      ← Navbar, current page, footer and support chat
    │   └── VendorLayout.jsx    ← vendor navbar, shop navigation and page area under /vendor
    ├── assets/images/          ← product, vendor, showroom and banner photos (WebP)
    ├── config/
    │   └── site.js             ← footer contact details and social links
    ├── context/                ← cart and wishlist (ShopProvider), messages and design requests (InboxProvider),
    │                             profile and saved cards (AccountProvider), orders and deliveries (OrdersProvider),
    │                             events and invitations (EventsProvider),
    │                             the vendor's shop, orders, products, profile, showrooms and chats (VendorProvider,
    │                             inside VendorLayout), and accountArea.js, which gives the shared account pages
    │                             the vendor's links, cards and wallet inside the vendor area
    ├── data/                   ← sample products, vendors, showrooms, size charts, reviews, events, jobs, measurements, FAQs
    ├── pages/
    │   ├── HomePage.jsx, VendorsPage.jsx, VendorPage.jsx,
    │   │   ShowroomsPage.jsx, ShowroomDetailsPage.jsx
    │   ├── ProductListPage.jsx ← shared template for the product list pages below
    │   ├── HotDealsPage.jsx, NewArrivalsPage.jsx, TopProductsPage.jsx, TopRatedPage.jsx
    │   ├── DiscountsPage.jsx, FaqsPage.jsx
    │   ├── ProductDetailsPage.jsx, ProductReviewsPage.jsx
    │   ├── CustomDesignRequestPage.jsx, CustomDesignsPage.jsx, MessagesPage.jsx
    │   ├── NotificationsPage.jsx
    │   ├── MessagePage.jsx     ← "not found" messages (page, product, vendor, job…)
    │   ├── PolicyPage.jsx      ← terms, privacy, return and cookie policy, from src/data/policies.js
    │   ├── AboutPage.jsx       ← about Cartora
    │   ├── dashboard/          ← dashboard, order details, return request, delivery requests
    │   ├── vendor/             ← vendor application, shop dashboard and customer messages
    │   ├── careers/            ← careers list, job details, job application
    │   ├── events/             ← events list, event form, designs, explore, sizes, invites
    │   ├── account/            ← profile, settings, wallet, withdraw, payment methods, add card
    │   ├── shop/               ← wishlist, cart, checkout and order placed pages
    │   └── auth/               ← one file per auth screen (sign in, sign up, verify, reset)
    ├── hooks/
    │   ├── useForm.js          ← form values, errors and submit handling
    │   ├── useListParams.js    ← list filter, search and page kept in the URL
    │   ├── useNotifications.js ← notifications with read state, shared by the navbar and the page
    │   └── useVendorNotifications.js ← the same for the vendor area
    ├── utils/
    │   ├── pricing.js          ← sale prices, totals and price formatting
    │   ├── cards.js            ← card number, expiry and CVC checks and formatting
    │   ├── address.js          ← address field validators shared by the dashboard forms
    │   ├── images.js           ← shrink photos to small squares for browser storage
    │   ├── tips.js             ← tip amount checks
    │   ├── notifications.js    ← notifications built from orders, design requests and events
    │   ├── vendorNotifications.js ← shop notifications built from orders, requests, messages and stock
    │   ├── readStore.js        ← read state for notifications, saved in the browser
    │   ├── signup.js           ← sign up role and email kept between the verify screens
    │   ├── dates.js            ← "3 hours ago", times, dates and event dates
    │   ├── designs.js          ← an approved design request as a checkout line
    │   ├── storage.js          ← safe localStorage read and write
    │   ├── search.js           ← word matching for the search boxes
    │   └── validation.js       ← validation rules and error messages
    └── components/
        ├── account/            ← Avatar, AvatarPicker, CardRow, logout and payment method dialogs
        ├── auth/               ← AuthCard, OtpForm, RoleSelector, SpamNote
        ├── chat/               ← ConversationList, ChatPanel, MessageComposer
        ├── dashboard/          ← OrderCard, StatusBadge, StarRating, review and report dialogs, address fields
        ├── careers/            ← JobCard, JobMeta, CvUpload, RepeatSection, application fields and checks
        ├── checkout/           ← address, order summary, coupon and tip dialogs
        ├── designs/            ← measurements menu and form
        ├── events/             ← EventCard, GuestName, useEventFromUrl
        ├── details/            ← product details panels, SizePicker, size guide and "Add to Event" dialogs
        ├── home/               ← HeroCarousel, CategoryStrip, PromoBanner
        ├── notifications/      ← NotificationList, shared by the shopper and vendor pages
        ├── layout/             ← Footer, PageShell, PageIntro, PageHeader, SocialIcon
        ├── product/            ← ProductCard, ProductSection, CategoryTabs, RatingStars, StockBadge
        ├── shop/               ← rows and buttons shared by the cart and wishlist
        ├── showroom/           ← ShowroomCard, ShowroomFilters, ShowroomLocation
        ├── support/            ← SupportChat, QuickActions
        ├── ui/                 ← shared pieces: form fields, Modal, ConfirmModal, Pagination, FileDrop, SearchBar, CardGrid, BackButton, TextLink
        ├── vendor/             ← VendorCard
        ├── vendor-portal/      ← VendorNavbar, VendorSidebar, OrderStatusSelect, CustomerAvatar, list tools,
        │                         detail cards, return and request actions, quote and reason modals
        │                         product card, product form, image and size pickers, Toggle
        │                         StatCard, PeriodSelect
        ├── vendor-profile/     ← InfoCard, PhotoUpload, CategoryPicker, personal info, showroom and hours dialogs
        ├── vendor-signup/      ← ShowroomHours, CameraModal, hour helpers
        └── navbar/
            ├── Navbar.jsx      ← main navbar: desktop layout + hamburger button
            ├── Logo.jsx        ← "Cartora" gradient text logo
            ├── NavLinks.jsx    ← Vendors / Showroom links with active state
            ├── AuthActions.jsx ← SignUpLink and SignInButton
            ├── MobileMenu.jsx  ← dropdown menu for small screens
            └── navConfig.js    ← link labels and their paths
```

## Common changes

### Change a color or font

All theme values are in [`src/index.css`](src/index.css), inside `@theme`:

| Variable | Value | Used for |
| --- | --- | --- |
| `--color-page` | `#111111` | Page background |
| `--color-surface` | `#1a1a1a` | Navbar background |
| `--color-line` | `#2b2b2b` | Navbar border |
| `--color-brand` | `#8a00ff` | Sign In button |
| `--color-brand-hover` | `#7300d6` | Sign In button on hover |
| `--color-brand-light` | `#9d2bff` | Sign Up text, active link, link hover |
| `--color-brand-blue` | `#3b82f6` | Start of the logo gradient |
| `--color-accent` | `#8f0a9e` | Field icons, code box borders |
| `--color-accent-light` | `#c02fd3` | Links in the auth forms |
| `--color-danger` | `#f0386b` | Error messages |
| `--font-sans` | Poppins | Body text |
| `--font-heading` | Cormorant Garamond | Auth screen titles |
| `--font-brand` | Playfair Display | Logo |

When you change a value here, every place that uses it changes too. Each variable becomes a
Tailwind class: `--color-brand` gives `bg-brand`, `text-brand` and so on.

### Add or rename a navbar link

1. Add the path to [`src/routes/paths.js`](src/routes/paths.js):
   ```js
   export const PATHS = {
     // ...
     deals: '/deals',
   }
   ```
2. Add the link to `NAV_LINKS` in [`src/components/navbar/navConfig.js`](src/components/navbar/navConfig.js):
   ```js
   { label: 'Deals', to: PATHS.deals },
   ```

The desktop navbar and the mobile menu both read this list, so you only change it once.
Then add a route for the path in [`src/App.jsx`](src/App.jsx).

### Replace the text logo with an image

Put the logo file (SVG preferred) in `src/assets/` and use it in
[`src/components/navbar/Logo.jsx`](src/components/navbar/Logo.jsx) in place of the `<span>`:

```jsx
import logo from '../../assets/cartora-logo.svg'

<img src={logo} alt="Cartora" className="h-10 w-auto" />
```

### Add a page

Create a component (for example `src/pages/HotDealsPage.jsx`)
and set it as the `element` of its route in [`src/App.jsx`](src/App.jsx). It renders under the
navbar through `<Outlet />` in `RootLayout.jsx`.

## Responsive behavior

| Screen width | What shows |
| --- | --- |
| Below 640px (mobile) | Logo, wishlist, cart and a hamburger button. The menu also holds Messages and My Custom Designs. |
| 640px to 1023px (tablet) | Logo, the four icons and a hamburger button |
| 1024px and up (desktop) | Full navbar. Text reaches the Figma sizes from 1280px. |

The menu closes when you pick a link, press `Escape`, or widen the screen past 1024px.

## Notes

- No backend API is connected yet. Search for `TODO` in `src/` to find where each call goes.
- Before launch, replace the placeholder contact details in `src/config/site.js`.
- Photos are from [Unsplash](https://unsplash.com/license), free to use under its license.
- Policy text in `src/data/policies.js` is a draft. Have it reviewed before launch.
- The withdrawal fee and minimum are in `src/data/account.js`. The backend must apply the real ones.
- FAQ questions and answers are in `src/data/faqs.js`. Check them against the final policies.
- Size charts are in `src/data/sizes.js` and the measurement fields in `src/data/measurements.js`.
- The code length is `OTP_LENGTH` in `src/components/auth/OtpForm.jsx`. It must match the backend.
- The colors were taken from the Figma screenshot. Update them in `src/index.css` if the
  exact Figma values differ.
