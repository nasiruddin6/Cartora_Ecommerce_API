import { createBrowserRouter, RouterProvider } from 'react-router'
import RootLayout from './layouts/RootLayout'
import HomePage from './pages/HomePage'
import CustomDesignRequestPage from './pages/CustomDesignRequestPage'
import CustomDesignsPage from './pages/CustomDesignsPage'
import MessagePage from './pages/MessagePage'
import MessagesPage from './pages/MessagesPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import ProductReviewsPage from './pages/ProductReviewsPage'
import ShowroomDetailsPage from './pages/ShowroomDetailsPage'
import ShowroomsPage from './pages/ShowroomsPage'
import VendorPage from './pages/VendorPage'
import VendorsPage from './pages/VendorsPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import SignInPage from './pages/auth/SignInPage'
import SignUpPage from './pages/auth/SignUpPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import VerifyPhonePage from './pages/auth/VerifyPhonePage'
import VerifyResetCodePage from './pages/auth/VerifyResetCodePage'
import CartPage from './pages/shop/CartPage'
import CheckoutPage from './pages/shop/CheckoutPage'
import OrderPlacedPage from './pages/shop/OrderPlacedPage'
import WishlistPage from './pages/shop/WishlistPage'
import { PATHS } from './routes/paths'

// Pages that are linked but not built yet.
const UPCOMING_PAGES = [
  [PATHS.topProducts, 'Top Products'],
  [PATHS.topRated, 'Top Rated'],
  [PATHS.hotDeals, 'Hot Deals'],
  [PATHS.newArrivals, 'New Arrivals'],
  [PATHS.discounts, 'Discounts'],
  [PATHS.about, 'About Cartora'],
  [PATHS.careers, 'Careers'],
  [PATHS.faqs, 'FAQs'],
  [PATHS.terms, 'Terms of Service'],
  [PATHS.privacy, 'Privacy Policy'],
  [PATHS.cookies, 'Cookie Policy'],
]

const router = createBrowserRouter([
  {
    path: PATHS.home,
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: PATHS.vendors, element: <VendorsPage /> },
      { path: PATHS.vendor, element: <VendorPage /> },
      { path: PATHS.showroom, element: <ShowroomsPage /> },
      { path: PATHS.showroomDetails, element: <ShowroomDetailsPage /> },

      { path: PATHS.product, element: <ProductDetailsPage /> },
      { path: PATHS.productReviews, element: <ProductReviewsPage /> },
      { path: PATHS.customDesignRequest, element: <CustomDesignRequestPage /> },
      { path: PATHS.customDesigns, element: <CustomDesignsPage /> },
      { path: PATHS.messages, element: <MessagesPage /> },
      { path: PATHS.conversation, element: <MessagesPage /> },

      { path: PATHS.wishlist, element: <WishlistPage /> },
      { path: PATHS.cart, element: <CartPage /> },
      { path: PATHS.checkout, element: <CheckoutPage /> },
      { path: PATHS.orderPlaced, element: <OrderPlacedPage /> },

      { path: PATHS.login, element: <SignInPage /> },
      { path: PATHS.register, element: <SignUpPage /> },
      { path: PATHS.verifyEmail, element: <VerifyEmailPage /> },
      { path: PATHS.verifyPhone, element: <VerifyPhonePage /> },
      { path: PATHS.forgotPassword, element: <ForgotPasswordPage /> },
      { path: PATHS.verifyResetCode, element: <VerifyResetCodePage /> },
      { path: PATHS.resetPassword, element: <ResetPasswordPage /> },

      ...UPCOMING_PAGES.map(([path, title]) => ({
        path,
        element: <MessagePage title={title} text="This page is coming soon." />,
      })),
      {
        path: '*',
        element: <MessagePage title="Page not found" text="The page you opened does not exist." />,
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
