import { PRODUCT_LIMITS as L } from '../../data/vendorProducts'
import { todayInputValue } from '../../utils/dates'

export const toFormValues = (product) => ({
  name: product?.name ?? '',
  description: product?.description ?? '',
  price: product ? String(product.price) : '',
  category: product?.category ?? '',
  stock: product ? String(product.stock) : '',
  weight: product?.weight ? String(product.weight) : '',
  images: product?.images ?? [],
  sizeKind: product?.sizeKind ?? '',
  sizes: product?.sizes ?? [],
  hasDiscount: (product?.discount ?? 0) > 0,
  discount: product?.discount ? String(product.discount) : '',
  discountEnds: product?.discountEnds ?? '',
  mixDesign: product?.mixDesign ?? false,
  customDesign: product?.customDesign ?? false,
  hidden: product?.hidden ?? false,
})

const lengthBetween = (label, min, max) => (value) => {
  const length = value.trim().length
  if (length === 0) return `${label} is required.`
  if (length < min) return `${label} needs at least ${min} characters.`
  return length > max ? `Use up to ${max} characters.` : ''
}

const wholeNumber = (label, min, max) => (value) => {
  if (value.trim() === '') return `${label} is required.`
  const number = Number(value)
  if (!Number.isInteger(number)) return `${label} must be a whole number.`
  if (number < min) return `${label} must be at least ${min}.`
  return number > max ? `${label} can be at most ${max.toLocaleString('en-US')}.` : ''
}

export const VALIDATORS = {
  name: lengthBetween('Product name', L.nameMin, L.nameMax),
  description: lengthBetween('Description', L.descriptionMin, L.descriptionMax),
  price: (value) => {
    if (value.trim() === '') return 'Price is required.'
    const number = Number(value)
    if (!Number.isFinite(number) || number <= 0) return 'Enter a price above $0.'
    if (number > L.priceMax) return `Price can be at most $${L.priceMax.toLocaleString('en-US')}.`
    return /^\d+(\.\d{1,2})?$/.test(value.trim()) ? '' : 'Use at most two decimal places.'
  },
  category: (value) => (value ? '' : 'Choose a category.'),
  stock: wholeNumber('Quantity', 0, L.stockMax),
  weight: wholeNumber('Weight', 1, L.weightMax),
  images: (value) => (value.length > 0 ? '' : 'Add at least one photo.'),
  sizes: (value, values) => (values.sizeKind && value.length === 0 ? 'Pick at least one size, or choose no sizes.' : ''),
  discount: (value, values) => (values.hasDiscount ? wholeNumber('Discount', 1, L.discountMax)(value) : ''),
  discountEnds: (value, values) =>
    values.hasDiscount && value && value <= todayInputValue() ? 'Choose a date after today, or leave it empty.' : '',
}

export const toProduct = (values) => ({
  name: values.name.trim(),
  description: values.description.trim(),
  price: Number(values.price),
  category: values.category,
  stock: Number(values.stock),
  weight: Number(values.weight),
  images: values.images,
  sizeKind: values.sizeKind,
  sizes: values.sizeKind ? values.sizes : [],
  discount: values.hasDiscount ? Number(values.discount) : 0,
  discountEnds: values.hasDiscount ? values.discountEnds : '',
  mixDesign: values.mixDesign,
  customDesign: values.customDesign,
  hidden: values.hidden,
})
