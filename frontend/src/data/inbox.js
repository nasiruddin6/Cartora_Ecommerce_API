// Sample conversations and design requests used until the messages API is connected.
const minutesAgo = (minutes) => Date.now() - minutes * 60_000

export const SAMPLE_CONVERSATIONS = {
  'prince-of-darzi': [
    { id: 'p1', mine: true, text: 'Hi, can you make the bomber jacket with a slightly longer sleeve?', sentAt: minutesAgo(190) },
    { id: 'p2', mine: false, text: 'Yes, up to two inches longer is no problem. Send me your arm length when you place the request.', sentAt: minutesAgo(172) },
  ],
  'rose-and-thread': [
    { id: 'r1', mine: true, text: 'Is the shirt dress available in another color?', sentAt: minutesAgo(1500) },
    { id: 'r2', mine: false, text: 'I can make it in navy or olive. Both take about a week.', sentAt: minutesAgo(1460) },
  ],
  'atelier-noor': [
    { id: 'a1', mine: false, text: 'Thank you for reaching out. Tell me about the occasion and I will suggest a fabric.', sentAt: minutesAgo(4400) },
  ],
}

export const SAMPLE_REQUESTS = [
  { id: 'sample-1', slug: 'dress-shirts', price: 44, status: 'approved' },
  { id: 'sample-2', slug: 'red-gown', price: 160, status: 'cancelled' },
]
