// Sample events used until the events API is connected.
const daysFromNow = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export const PURCHASE_OPTIONS = {
  creator: { label: 'By Creator', hint: 'You order for everyone, using the sizes your guests send.' },
  participants: { label: 'By Participants', hint: 'Each guest orders their own outfit.' },
}

export const INVITE_STATUSES = {
  invited: { label: 'Invited', style: 'text-white/60' },
  pending: { label: 'Pending order', style: 'text-amber-300' },
  ordered: { label: 'Order placed', style: 'text-emerald-400' },
}

export const DESCRIPTION_MAX = 500

// `role` is "host" for events the shopper created and "guest" for invitations.
export const SAMPLE_EVENTS = [
  {
    id: 'sample-e1',
    role: 'host',
    sample: true,
    title: 'Birthday Family Outfit',
    description: 'Matching outfits for Mum’s 60th birthday dinner. Pick your size by Friday.',
    date: daysFromNow(21),
    time: '14:00',
    address: 'Mohakhali, Dhaka',
    purchaseBy: 'creator',
    products: ['shirt-dress', 'dress-shirts'],
    invites: [
      { email: 'nadia@example.com', name: 'Nadia Rahman', status: 'ordered', sizes: { 'shirt-dress': 'M' } },
      { email: 'tariq@example.com', name: 'Tariq Aziz', status: 'pending', sizes: { 'dress-shirts': 'L' } },
      { email: 'mim@example.com', name: 'Mim Chowdhury', status: 'pending', sizes: {} },
    ],
  },
  {
    id: 'sample-e2',
    role: 'guest',
    sample: true,
    host: 'Priya Nair',
    title: 'Winter Wedding Guest Outfit',
    description: 'Everyone in navy and cream for the reception. Order your own piece.',
    date: daysFromNow(45),
    time: '18:00',
    address: 'Banani, Dhaka',
    purchaseBy: 'participants',
    products: ['check-suit', 'camel-coat'],
    mySizes: {},
  },
  {
    id: 'sample-e3',
    role: 'guest',
    sample: true,
    host: 'Lucas Martin',
    title: 'Team Eid Celebration',
    description: 'Lucas orders for the whole team. Send your size and he does the rest.',
    date: daysFromNow(30),
    time: '11:00',
    address: 'Gulshan, Dhaka',
    purchaseBy: 'creator',
    products: ['white-tee'],
    mySizes: {},
  },
]
