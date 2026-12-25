// Showroom opening hours: one row per day, in half-hour steps.
export const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export const TIMES = Array.from({ length: 48 }, (_, index) => {
  const hours = String(Math.floor(index / 2)).padStart(2, '0')
  return `${hours}:${index % 2 ? '30' : '00'}`
})

const label = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' })
export const formatTime = (time) => label.format(new Date(`2000-01-01T${time}`))

// A common starting point the vendor can change: open every day but Friday.
export const defaultHours = () =>
  Object.fromEntries(DAYS.map((day) => [day, { open: day !== 'Friday', opens: '10:00', closes: '20:00' }]))

/** Errors keyed by day, plus `all` when the showroom is never open. */
export const validateHours = (hours) => {
  const errors = {}
  if (!DAYS.some((day) => hours[day].open)) errors.all = 'Open the showroom on at least one day.'
  for (const day of DAYS) {
    const { open, opens, closes } = hours[day]
    if (open && closes <= opens) errors[day] = 'Closing time must be after opening time.'
  }
  return errors
}
