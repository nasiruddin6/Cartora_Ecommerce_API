import { createBrowserRouter, RouterProvider } from 'react-router'
import RootLayout from './layouts/RootLayout'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import SignInPage from './pages/auth/SignInPage'
import SignUpPage from './pages/auth/SignUpPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import VerifyPhonePage from './pages/auth/VerifyPhonePage'
import VerifyResetCodePage from './pages/auth/VerifyResetCodePage'
import { PATHS } from './routes/paths'

const router = createBrowserRouter([
  {
    path: PATHS.home,
    element: <RootLayout />,
    children: [
      { path: PATHS.login, element: <SignInPage /> },
      { path: PATHS.register, element: <SignUpPage /> },
      { path: PATHS.verifyEmail, element: <VerifyEmailPage /> },
      { path: PATHS.verifyPhone, element: <VerifyPhonePage /> },
      { path: PATHS.forgotPassword, element: <ForgotPasswordPage /> },
      { path: PATHS.verifyResetCode, element: <VerifyResetCodePage /> },
      { path: PATHS.resetPassword, element: <ResetPasswordPage /> },

      // Not built yet: these render only the layout.
      { path: PATHS.vendors, element: null },
      { path: PATHS.showroom, element: null },
      { path: PATHS.terms, element: null },
      { path: PATHS.privacy, element: null },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
