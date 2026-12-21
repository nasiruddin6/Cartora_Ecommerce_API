// Sample vendors used until the vendors API is connected.
const images = import.meta.glob('../assets/images/vendors/*.webp', {
  eager: true,
  import: 'default',
})

const RAW_VENDORS = [
  { slug: 'prince-of-darzi', name: 'Prince of Darzi', owner: 'Farhan Kabir', bio: 'I cut and stitch menswear by hand, from everyday shirts to three-piece suits, with a fit made for you.' },
  { slug: 'rose-and-thread', name: 'Rose & Thread', owner: 'Maya Collins', bio: 'I design easy, feminine pieces in soft prints, and adjust every dress to the way you like to wear it.' },
  { slug: 'northlane-cobblers', name: 'Northlane Cobblers', owner: 'Daniel Reed', bio: 'I work with leather and denim to make shoes and jackets that look better with every year of wear.' },
  { slug: 'atelier-noor', name: 'Atelier Noor', owner: 'Sofia Noor', bio: 'I create coats and evening wear with clean lines, rich fabric and careful hand finishing.' },
  { slug: 'lumen-jewels', name: 'Lumen Jewels', owner: 'Victor Hale', bio: 'I craft rings and pearls in small batches, and can reset a stone or resize a piece on request.' },
  { slug: 'casa-mira', name: 'Casa Mira', owner: 'Mira Santos', bio: 'I choose warm, simple furniture and linen that make a home feel calm and lived in.' },
  { slug: 'little-loom', name: 'Little Loom', owner: 'Emma Wells', bio: 'I make soft, sturdy clothes for children who climb, run and spill things.' },
  { slug: 'velvet-beauty', name: 'Velvet Beauty', owner: 'Clara James', bio: 'I put together makeup sets in wearable shades for quick, polished looks.' },
]

export const VENDORS = RAW_VENDORS.map((vendor) => ({
  ...vendor,
  image: images[`../assets/images/vendors/${vendor.slug}.webp`],
}))

export const getVendor = (slug) => VENDORS.find((vendor) => vendor.slug === slug)
