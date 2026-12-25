import { createBrowserRouter, RouterProvider } from 'react-router'
import RootLayout from './layouts/RootLayout'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/dashboard/DashboardPage'
import DeliveriesPage from './pages/dashboard/DeliveriesPage'
import NewDeliveryPage from './pages/dashboard/NewDeliveryPage'
import OrderDetailsPage from './pages/dashboard/OrderDetailsPage'
import ReturnRequestPage from './pages/dashboard/ReturnRequestPage'
import AddCardPage from './pages/account/AddCardPage'
import ChangePasswordPage from './pages/account/ChangePasswordPage'
import EditProfilePage from './pages/account/EditProfilePage'
import NotificationsPage from './pages/NotificationsPage'
import CareersPage from './pages/careers/CareersPage'
import JobApplicationPage from './pages/careers/JobApplicationPage'
import JobDetailsPage from './pages/careers/JobDetailsPage'
import EventDesignsPage from './pages/events/EventDesignsPage'
import EventFormPage from './pages/events/EventFormPage'
import EventInvitesPage from './pages/events/EventInvitesPage'
import EventProductPage from './pages/events/EventProductPage'
import EventSizesPage from './pages/events/EventSizesPage'
import EventsPage from './pages/events/EventsPage'
import ExploreDesignsPage from './pages/events/ExploreDesignsPage'
import InviteFriendsPage from './pages/events/InviteFriendsPage'
import PaymentMethodsPage from './pages/account/PaymentMethodsPage'
import ProfilePage from './pages/account/ProfilePage'
import SettingsPage from './pages/account/SettingsPage'
import WalletPage from './pages/account/WalletPage'
import WithdrawPage from './pages/account/WithdrawPage'
import PolicyPage from './pages/PolicyPage'
import DiscountsPage from './pages/DiscountsPage'
import FaqsPage from './pages/FaqsPage'
import HotDealsPage from './pages/HotDealsPage'
import NewArrivalsPage from './pages/NewArrivalsPage'
import TopProductsPage from './pages/TopProductsPage'
import TopRatedPage from './pages/TopRatedPage'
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
import VendorApplicationPage from './pages/vendor/VendorApplicationPage'
import VendorDashboardPage from './pages/vendor/VendorDashboardPage'
import VendorMessagesPage from './pages/vendor/VendorMessagesPage'
import VendorOrdersPage from './pages/vendor/VendorOrdersPage'
import VendorOrderDetailsPage from './pages/vendor/VendorOrderDetailsPage'
import VendorReturnDetailsPage from './pages/vendor/VendorReturnDetailsPage'
import VendorRequestsPage from './pages/vendor/VendorRequestsPage'
import VendorRequestDetailsPage from './pages/vendor/VendorRequestDetailsPage'
import VendorProductsPage from './pages/vendor/VendorProductsPage'
import VendorProductDetailsPage from './pages/vendor/VendorProductDetailsPage'
import VendorProductFormPage from './pages/vendor/VendorProductFormPage'
import VendorAnalyticsPage from './pages/vendor/VendorAnalyticsPage'
import VendorAnalyticsDetailsPage from './pages/vendor/VendorAnalyticsDetailsPage'
import VendorNotificationsPage from './pages/vendor/VendorNotificationsPage'
import VendorProfilePage from './pages/vendor/VendorProfilePage'
import VendorShowroomPage from './pages/vendor/VendorShowroomPage'
import VendorAddShowroomPage from './pages/vendor/VendorAddShowroomPage'
import VendorWalletPage from './pages/vendor/VendorWalletPage'
import VendorLayout from './layouts/VendorLayout'
import CartPage from './pages/shop/CartPage'
import CheckoutPage from './pages/shop/CheckoutPage'
import OrderPlacedPage from './pages/shop/OrderPlacedPage'
import WishlistPage from './pages/shop/WishlistPage'
import { PATHS } from './routes/paths'

// Pages that are linked but not built yet.
const UPCOMING_PAGES = [
  [PATHS.about, 'About Cartora'],
  [PATHS.cookies, 'Cookie Policy'],
]

const router = createBrowserRouter([
  {
    path: PATHS.home,
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: PATHS.vendors, element: <VendorsPage /> },
      { path: PATHS.topVendors, element: <VendorsPage top /> },
      { path: PATHS.vendor, element: <VendorPage /> },
      { path: PATHS.showroom, element: <ShowroomsPage /> },
      { path: PATHS.showroomDetails, element: <ShowroomDetailsPage /> },

      { path: PATHS.hotDeals, element: <HotDealsPage /> },
      { path: PATHS.newArrivals, element: <NewArrivalsPage /> },
      { path: PATHS.topProducts, element: <TopProductsPage /> },
      { path: PATHS.topRated, element: <TopRatedPage /> },
      { path: PATHS.discounts, element: <DiscountsPage /> },
      { path: PATHS.faqs, element: <FaqsPage /> },
      { path: PATHS.product, element: <ProductDetailsPage /> },
      { path: PATHS.productReviews, element: <ProductReviewsPage /> },
      { path: PATHS.customDesignRequest, element: <CustomDesignRequestPage /> },
      { path: PATHS.customDesigns, element: <CustomDesignsPage /> },
      { path: PATHS.messages, element: <MessagesPage /> },
      { path: PATHS.conversation, element: <MessagesPage /> },

      { path: PATHS.dashboard, element: <DashboardPage /> },
      { path: PATHS.orderDetails, element: <OrderDetailsPage /> },
      { path: PATHS.returnRequest, element: <ReturnRequestPage /> },
      { path: PATHS.deliveries, element: <DeliveriesPage /> },
      { path: PATHS.newDelivery, element: <NewDeliveryPage /> },

      { path: PATHS.profile, element: <ProfilePage /> },
      { path: PATHS.editProfile, element: <EditProfilePage /> },
      { path: PATHS.careers, element: <CareersPage /> },
      { path: PATHS.notifications, element: <NotificationsPage /> },
      { path: PATHS.job, element: <JobDetailsPage /> },
      { path: PATHS.jobApply, element: <JobApplicationPage /> },
      { path: PATHS.events, element: <EventsPage /> },
      { path: PATHS.newEvent, element: <EventFormPage /> },
      { path: PATHS.editEvent, element: <EventFormPage /> },
      { path: PATHS.eventDesigns, element: <EventDesignsPage /> },
      { path: PATHS.exploreDesigns, element: <ExploreDesignsPage /> },
      { path: PATHS.eventProduct, element: <EventProductPage /> },
      { path: PATHS.eventSizes, element: <EventSizesPage /> },
      { path: PATHS.inviteFriends, element: <InviteFriendsPage /> },
      { path: PATHS.eventInvites, element: <EventInvitesPage /> },
      { path: PATHS.settings, element: <SettingsPage /> },
      { path: PATHS.changePassword, element: <ChangePasswordPage /> },
      { path: PATHS.wallet, element: <WalletPage /> },
      { path: PATHS.withdraw, element: <WithdrawPage /> },
      { path: PATHS.paymentMethods, element: <PaymentMethodsPage /> },
      { path: PATHS.addCard, element: <AddCardPage /> },
      { path: PATHS.terms, element: <PolicyPage policy="terms" /> },
      { path: PATHS.privacy, element: <PolicyPage policy="privacy" /> },
      { path: PATHS.returnPolicy, element: <PolicyPage policy="returns" /> },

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
      { path: PATHS.vendorApply, element: <VendorApplicationPage /> },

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
  {
    path: PATHS.vendorDashboard,
    element: <VendorLayout />,
    children: [
      { index: true, element: <VendorDashboardPage /> },
      { path: PATHS.vendorMessages, element: <VendorMessagesPage /> },
      { path: PATHS.vendorConversation, element: <VendorMessagesPage /> },
      { path: PATHS.vendorOrders, element: <VendorOrdersPage /> },
      { path: PATHS.vendorOrder, element: <VendorOrderDetailsPage /> },
      { path: PATHS.vendorReturn, element: <VendorReturnDetailsPage /> },
      { path: PATHS.vendorRequests, element: <VendorRequestsPage /> },
      { path: PATHS.vendorRequest, element: <VendorRequestDetailsPage /> },
      { path: PATHS.vendorProducts, element: <VendorProductsPage /> },
      { path: PATHS.vendorAddProduct, element: <VendorProductFormPage /> },
      { path: PATHS.vendorProduct, element: <VendorProductDetailsPage /> },
      { path: PATHS.vendorEditProduct, element: <VendorProductFormPage /> },
      { path: PATHS.vendorAnalytics, element: <VendorAnalyticsPage /> },
      { path: PATHS.vendorAnalyticsProduct, element: <VendorAnalyticsDetailsPage /> },
      { path: PATHS.vendorNotifications, element: <VendorNotificationsPage /> },
      { path: PATHS.vendorProfile, element: <VendorProfilePage /> },
      { path: PATHS.vendorAddShowroom, element: <VendorAddShowroomPage /> },
      { path: PATHS.vendorShowroom, element: <VendorShowroomPage /> },
      { path: PATHS.vendorWallet, element: <VendorWalletPage /> },
      { path: PATHS.vendorWithdraw, element: <WithdrawPage /> },
      { path: PATHS.vendorPaymentMethods, element: <PaymentMethodsPage /> },
      { path: PATHS.vendorAddCard, element: <AddCardPage /> },
      { path: PATHS.vendorSettings, element: <SettingsPage /> },
      { path: PATHS.vendorChangePassword, element: <ChangePasswordPage /> },
      { path: PATHS.vendorTerms, element: <PolicyPage policy="terms" /> },
      { path: PATHS.vendorPrivacy, element: <PolicyPage policy="privacy" /> },
      { path: PATHS.vendorReturnPolicy, element: <PolicyPage policy="returns" /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
