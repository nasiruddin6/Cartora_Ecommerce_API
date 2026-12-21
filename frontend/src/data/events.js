// Sample events used until shoppers can create their own.
const inDays = (days, hour) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date
}

export const EVENTS = [
  { id: 'birthday', name: 'Birthday Family Outfit', date: inDays(21, 14), location: 'Mohakhali, Dhaka' },
  { id: 'wedding', name: 'Winter Wedding Guest List', date: inDays(45, 18), location: 'Banani, Dhaka' },
]
