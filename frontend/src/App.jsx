import { createBrowserRouter, RouterProvider } from 'react-router'
import RootLayout from './layouts/RootLayout'
import HomePage from './pages/HomePage'
import MessagePage from './pages/MessagePage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import SignInPage from './pages/auth/SignInPage'
import SignUpPage from './pages/auth/SignUpPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import VerifyPhonePage from './pages/auth/VerifyPhonePage'
import VerifyResetCodePage from './pages/auth/VerifyResetCodePage'
import { PATHS } from './routes/paths'

// Pages that are linked but not built yet.
const UPCOMING_PAGES = [
  [PATHS.vendors, 'Vendors'],
  [PATHS.showroom, 'Showroom'],
  [PATHS.product, 'Product Details'],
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
