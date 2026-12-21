import { Star } from 'lucide-react'

const STARS = [1, 2, 3, 4, 5]

export default function RatingStars({ rating }) {
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className="flex gap-0.5">
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          strokeWidth={0}
          className={`size-3 ${star <= Math.round(rating) ? 'fill-amber-400' : 'fill-white/35'}`}
        />
      ))}
    </span>
  )
}
