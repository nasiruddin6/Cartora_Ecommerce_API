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
