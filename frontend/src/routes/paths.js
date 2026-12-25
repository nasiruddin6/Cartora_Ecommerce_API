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

  profile: '/profile',
  editProfile: '/profile/edit',
  events: '/events',
  settings: '/settings',
  changePassword: '/settings/password',
  wallet: '/wallet',
  withdraw: '/wallet/withdraw',
  paymentMethods: '/payment-methods',
  addCard: '/payment-methods/add',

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
  returnPolicy: '/return-policy',
  privacy: '/privacy',
  cookies: '/cookies',
}
