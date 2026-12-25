import { useEffect, useState } from 'react'
import { readList, writeList } from '../utils/storage'
import { AccountContext } from './accountContext'

const PROFILE_KEY = 'cartora:profile'
const CARDS_KEY = 'cartora:cards'

const EMPTY_PROFILE = {
  name: '',
  username: '',
  email: '',
  phone: '',
  address: '',
  contactBy: 'email',
  avatar: null,
}

const loadProfile = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY))
    return saved && typeof saved === 'object' ? { ...EMPTY_PROFILE, ...saved } : EMPTY_PROFILE
  } catch {
    return EMPTY_PROFILE
  }
}

// Only the brand, last four digits and expiry are kept, never the full number or CVC.
const loadCards = () =>
  readList(CARDS_KEY).filter(
    (card) => card?.id && /^\d{4}$/.test(card.last4) && card.expMonth && card.expYear,
  )

// TODO: load and save the profile and cards through the API once the backend is ready.
// Card details must go straight to the payment provider (for example Stripe Elements).
export default function AccountProvider({ children }) {
  const [profile, setProfile] = useState(loadProfile)
  const [cards, setCards] = useState(loadCards)

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    } catch {
      // Storage can be full or blocked. The profile still works until the page reloads.
    }
  }, [profile])
  useEffect(() => { writeList(CARDS_KEY, cards) }, [cards])

  const value = {
    profile,
    updateProfile: (changes) => setProfile((current) => ({ ...current, ...changes })),
    cards,
    addCard: ({ brand, last4, expMonth, expYear, country }) =>
      setCards((current) => [
        ...current,
        { id: crypto.randomUUID(), brand, last4, expMonth, expYear, country },
      ]),
    removeCard: (id) => setCards((current) => current.filter((card) => card.id !== id)),
  }

  return <AccountContext value={value}>{children}</AccountContext>
}
