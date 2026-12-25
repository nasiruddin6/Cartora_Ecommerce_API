const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

const UNITS = [
  ['month', 30 * 24 * 60],
  ['week', 7 * 24 * 60],
  ['day', 24 * 60],
  ['hour', 60],
  ['minute', 1],
]

/** Turns an age in minutes into text such as "3 hours ago". */
export const formatAge = (minutes) => {
  const unit = UNITS.find(([, size]) => minutes >= size)
  return unit ? relative.format(-Math.floor(minutes / unit[1]), unit[0]) : 'Just now'
}

export const formatTimeAgo = (timestamp) => formatAge((Date.now() - timestamp) / 60_000)

const dateTime = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })

export const formatDateTime = (date) => dateTime.format(date)

const time = new Intl.DateTimeFormat('en', { timeStyle: 'short' })

export const formatTime = (timestamp) => time.format(timestamp)

const eventDate = new Intl.DateTimeFormat('en', { dateStyle: 'medium' })

/** Formats an event's "YYYY-MM-DD" date and "HH:MM" time in the shopper's locale. */
export const formatEventDate = (date, time) => {
  const value = new Date(`${date}T${time || '00:00'}`)
  return Number.isNaN(value.getTime()) ? date : time ? dateTime.format(value) : eventDate.format(value)
}

/** Today's date as YYYY-MM-DD in the visitor's time zone, the format of a date input. */
export const todayInputValue = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

/** Formats a YYYY-MM-DD date input value without shifting it across time zones. */
export const formatInputDate = (value) => day.format(new Date(`${value}T00:00:00`))
