// Frontend route paths, grouped to mirror the backend apps
// (users, vendors, products).
export const PATHS = {
  home: '/',

  vendors: '/vendors',
  vendor: '/vendors/:slug',
  topVendors: '/top-vendors',
  showroom: '/showroom',
  showroomDetails: '/showroom/:slug',

  product: '/products/:slug',
  productReviews: '/products/:slug/reviews',
  customDesignRequest: '/products/:slug/custom-design',
  topProducts: '/top-products',
  topRated: '/top-rated',
  hotDeals: '/hot-deals',
  newArrivals: '/new-arrivals',
  discounts: '/discounts',

  wishlist: '/wishlist',
  cart: '/cart',
  checkout: '/checkout',
  orderPlaced: '/order-placed',

  messages: '/messages',
  conversation: '/messages/:slug',
  customDesigns: '/custom-designs',

  register: '/register',
  verifyEmail: '/verify-email',
  verifyPhone: '/verify-phone',
  login: '/login',
  forgotPassword: '/forgot-password',
  verifyResetCode: '/forgot-password/verify',
  resetPassword: '/reset-password',

  about: '/about',
  careers: '/careers',
  faqs: '/faqs',
  terms: '/terms',
  privacy: '/privacy',
  cookies: '/cookies',
}
