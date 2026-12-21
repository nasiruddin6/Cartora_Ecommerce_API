import { getVendor } from './vendors'

// Sample showrooms used until the vendors API is connected.
const images = import.meta.glob('../assets/images/showrooms/*.webp', {
  eager: true,
  import: 'default',
})

const RAW_SHOWROOMS = [
  { vendor: 'prince-of-darzi', branch: 'Gulshan', address: 'Gulshan 2', city: 'Dhaka' },
  { vendor: 'atelier-noor', branch: 'Banani', address: 'Banani 11', city: 'Dhaka' },
  { vendor: 'casa-mira', branch: 'Uttara', address: 'Uttara Sector 7', city: 'Dhaka' },
  { vendor: 'rose-and-thread', branch: 'Banani', address: 'Banani 17', city: 'Dhaka' },
  { vendor: 'northlane-cobblers', branch: 'Gulshan', address: 'Gulshan 1', city: 'Dhaka' },
  { vendor: 'lumen-jewels', branch: 'Gulshan', address: 'Gulshan 2', city: 'Dhaka' },
  { vendor: 'little-loom', branch: 'Dhanmondi', address: 'Dhanmondi 27', city: 'Dhaka' },
  { vendor: 'velvet-beauty', branch: 'Chattogram', address: 'GEC Circle', city: 'Chattogram' },
  { vendor: 'prince-of-darzi', branch: 'Dhanmondi', address: 'Dhanmondi 15', city: 'Dhaka' },
  { vendor: 'rose-and-thread', branch: 'Chattogram', address: 'Agrabad', city: 'Chattogram' },
  { vendor: 'atelier-noor', branch: 'Sylhet', address: 'Zindabazar', city: 'Sylhet' },
  { vendor: 'casa-mira', branch: 'Dhanmondi', address: 'Dhanmondi 2', city: 'Dhaka' },
]

export const SHOWROOMS = RAW_SHOWROOMS.map((showroom) => {
  const slug = `${showroom.vendor}-${showroom.branch.toLowerCase()}`
  const vendor = getVendor(showroom.vendor)
  return {
    ...showroom,
    slug,
    vendor,
    name: `${vendor.name} – ${showroom.branch} Branch`,
    location: `${showroom.address}, ${showroom.city}`,
    image: images[`../assets/images/showrooms/${slug}.webp`],
  }
})

export const CITIES = [...new Set(SHOWROOMS.map(({ city }) => city))]

export const getShowroom = (slug) => SHOWROOMS.find((showroom) => showroom.slug === slug)

export const getShowroomsByVendor = (vendorSlug) =>
  SHOWROOMS.filter(({ vendor }) => vendor.slug === vendorSlug)
