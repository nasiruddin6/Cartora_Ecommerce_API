import { createContext, useContext } from 'react'
import { SAMPLE_WALLET } from '../data/account'
import { PATHS } from '../routes/paths'
import { useAccount } from './accountContext'

/**
 * The account pages (settings, password, policies, wallet, cards) are shared by the shopper
 * and vendor areas. The vendor area provides its own paths, cards and wallet here; outside it
 * the pages use the shopper's.
 */
export const AccountAreaContext = createContext(null)

export const CUSTOMER_PATHS = {
  profile: PATHS.profile,
  settings: PATHS.settings,
  changePassword: PATHS.changePassword,
  wallet: PATHS.wallet,
  withdraw: PATHS.withdraw,
  paymentMethods: PATHS.paymentMethods,
  addCard: PATHS.addCard,
  terms: PATHS.terms,
  privacy: PATHS.privacy,
  returnPolicy: PATHS.returnPolicy,
  cookies: PATHS.cookies,
}

export const VENDOR_PATHS = {
  profile: PATHS.vendorProfile,
  settings: PATHS.vendorSettings,
  changePassword: PATHS.vendorChangePassword,
  wallet: PATHS.vendorWallet,
  withdraw: PATHS.vendorWithdraw,
  paymentMethods: PATHS.vendorPaymentMethods,
  addCard: PATHS.vendorAddCard,
  terms: PATHS.vendorTerms,
  privacy: PATHS.vendorPrivacy,
  returnPolicy: PATHS.vendorReturnPolicy,
  cookies: PATHS.vendorCookies,
}

export function useAccountArea() {
  const area = useContext(AccountAreaContext)
  const account = useAccount()
  return (
    area ?? {
      vendor: false,
      paths: CUSTOMER_PATHS,
      cards: account.cards,
      addCard: account.addCard,
      removeCard: account.removeCard,
      wallet: SAMPLE_WALLET,
    }
  )
}
