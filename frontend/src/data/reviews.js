// Sample reviews used until the reviews API is connected.
const REVIEWS = [
  { id: 1, name: 'Hannah Brooks', rating: 5, daysAgo: 2, text: 'Exactly as pictured. The finish is neat and it feels well made.' },
  { id: 2, name: 'Tariq Aziz', rating: 4, daysAgo: 5, text: 'Good quality for the price. Delivery took a day longer than I expected, but it arrived well packed.' },
  { id: 3, name: 'Priya Nair', rating: 5, daysAgo: 9, text: 'The vendor answered my questions quickly and the product was just right.' },
  { id: 4, name: 'Lucas Martin', rating: 4, daysAgo: 16, text: 'Looks great in person. The color is a little deeper than it seems on screen.' },
  { id: 5, name: 'Nadia Rahman', rating: 5, daysAgo: 24, text: 'I bought this as a gift and it was a big success. I would order from this shop again.' },
  { id: 6, name: 'Owen Fraser', rating: 4, daysAgo: 38, text: 'Solid and comfortable. I have used it every week since it came and it still looks new.' },
]

export const getReviews = () => REVIEWS
