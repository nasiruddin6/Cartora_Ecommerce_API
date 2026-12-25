// Sample job openings used until the careers API is connected.
const daysFromNow = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export const JOBS = [
  {
    slug: 'store-manager-dhaka',
    title: 'Store Manager – Fashion Outlet',
    team: 'Retail',
    city: 'Mohakhali, Dhaka',
    country: 'Bangladesh',
    workplace: 'On-site',
    type: 'Full-time',
    salary: [500, 700],
    summary: 'Run daily store operations, stock and a team of six. Fashion retail experience is a plus.',
    overview:
      'We are looking for a motivated, fashion-minded Store Manager to lead our showroom team in Dhaka. You will own daily operations, keep visual standards high and make every visit a great one for our customers.',
    responsibilities: [
      'Store operations and opening hours',
      'Sales targets and customer experience',
      'Hiring, coaching and scheduling the store team',
      'Visual merchandising with our vendors',
      'Stock counts and loss prevention',
    ],
    requirements: [
      'Bachelor’s degree in business, fashion management or a related field (preferred)',
      '2–4 years of retail management experience, ideally in fashion',
      'Clear communication and strong organisation',
      'Comfortable working weekends and holidays on a rota',
      'Confident with POS and inventory software',
    ],
    deadline: daysFromNow(24),
  },
  {
    slug: 'vendor-success-associate',
    title: 'Vendor Success Associate',
    team: 'Marketplace',
    city: 'Gulshan, Dhaka',
    country: 'Bangladesh',
    workplace: 'Hybrid',
    type: 'Full-time',
    salary: [450, 600],
    summary: 'Help tailors and boutiques set up their shops, list products and grow on Cartora.',
    overview:
      'Our vendors are independent tailors and boutiques. You will be their first point of contact: onboarding new shops, answering questions and helping them get more from the marketplace.',
    responsibilities: [
      'Onboard new vendors and check their listings',
      'Answer vendor questions by chat, email and phone',
      'Spot common problems and share them with the product team',
      'Run short training sessions for new vendors',
    ],
    requirements: [
      '1–3 years in customer success, account management or retail',
      'Fluent Bangla and good written English',
      'Patient, organised and happy to explain things more than once',
    ],
    deadline: daysFromNow(30),
  },
  {
    slug: 'frontend-engineer',
    title: 'Frontend Engineer (React)',
    team: 'Engineering',
    city: 'Bengaluru',
    country: 'India',
    workplace: 'Remote',
    type: 'Full-time',
    salary: [1800, 2600],
    summary: 'Build the storefront and vendor tools with React and Tailwind. Care about speed and accessibility.',
    overview:
      'You will work on the screens customers and vendors use every day: product pages, checkout, messages and the vendor dashboard. We value fast pages, clean code and interfaces that work for everyone.',
    responsibilities: [
      'Build and maintain React features end to end',
      'Work with designers on new screens and details',
      'Keep pages fast, accessible and well tested',
      'Review code and share what you learn',
    ],
    requirements: [
      '3+ years building production React apps',
      'Strong HTML, CSS and accessibility basics',
      'Experience with REST APIs and state management',
      'Comfortable working across time zones',
    ],
    deadline: daysFromNow(40),
  },
  {
    slug: 'visual-merchandiser-doha',
    title: 'Visual Merchandiser',
    team: 'Retail',
    city: 'West Bay, Doha',
    country: 'Qatar',
    workplace: 'On-site',
    type: 'Contract',
    salary: [1200, 1500],
    summary: 'Style our showroom windows and floor so every collection looks its best.',
    overview:
      'Our Doha showroom changes with every season. You will plan and build displays with our vendors and keep the floor looking fresh every week.',
    responsibilities: [
      'Plan window and in-store displays each season',
      'Work with vendors on how their pieces are shown',
      'Keep the showroom floor tidy and on brand',
    ],
    requirements: [
      '2+ years in visual merchandising or styling',
      'A portfolio of displays you have built',
      'Able to lift and move display pieces',
    ],
    deadline: daysFromNow(18),
  },
  {
    slug: 'content-writer',
    title: 'Fashion Content Writer',
    team: 'Marketing',
    city: 'Lahore',
    country: 'Pakistan',
    workplace: 'Remote',
    type: 'Part-time',
    salary: [400, 550],
    summary: 'Write product stories, style guides and emails that help shoppers choose with confidence.',
    overview:
      'Good words sell good clothes. You will write product descriptions, size guides, blog posts and emails in a clear, friendly voice.',
    responsibilities: [
      'Write and edit product descriptions with vendors',
      'Plan and write style guides and blog posts',
      'Write marketing emails and short social posts',
    ],
    requirements: [
      'Excellent written English',
      'A portfolio of fashion or lifestyle writing',
      'Able to meet weekly deadlines',
    ],
    deadline: daysFromNow(21),
  },
  {
    slug: 'customer-support-lead',
    title: 'Customer Support Lead',
    team: 'Support',
    city: 'Austin, Texas',
    country: 'United States',
    workplace: 'Hybrid',
    type: 'Full-time',
    salary: [3800, 4500],
    summary: 'Lead a small support team and make orders, returns and deliveries painless for shoppers.',
    overview:
      'You will lead our US support team, handle tricky cases yourself and improve the help pages and processes behind orders, returns and deliveries.',
    responsibilities: [
      'Lead and coach a team of four support agents',
      'Handle escalated order and return cases',
      'Improve help articles and support processes',
    ],
    requirements: [
      '3+ years in customer support, 1+ year leading a team',
      'Calm under pressure and clear in writing',
      'Experience with a help desk tool',
    ],
    deadline: daysFromNow(-3),
  },
]

export const getJob = (slug) => JOBS.find((job) => job.slug === slug)

export const isOpen = (job) => job.deadline >= new Date().toISOString().slice(0, 10)

/** Other open roles, same team first. */
export const getSimilarJobs = (job, count = 3) =>
  JOBS.filter((other) => other.slug !== job.slug && isOpen(other))
    .toSorted((a, b) => Number(b.team === job.team) - Number(a.team === job.team))
    .slice(0, count)

export const formatSalary = ([min, max]) => {
  const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  return `${money.format(min)}–${money.format(max)} / month`
}
