import { CATEGORIES } from '../../data/categories'
import { PRODUCT_LIMITS } from '../../data/vendorProducts'
import useForm from '../../hooks/useForm'
import { todayInputValue } from '../../utils/dates'
import FormField from '../ui/FormField'
import ImagePicker from './ImagePicker'
import { toFormValues, toProduct, VALIDATORS } from './productForm'
import SizePicker from './SizePicker'
import { vendorCard } from './styles'
import Toggle from './Toggle'

const CATEGORY_OPTIONS = CATEGORIES.map(({ slug, label }) => [slug, label])

const sectionTitle = 'mb-4 text-lg font-medium'

/** Add or edit a product. The page's header buttons submit it through `id`. */
export default function ProductForm({ id, product, onSubmit, error }) {
  const { values, errors, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: toFormValues(product),
    validators: VALIDATORS,
    onSubmit: (formValues) => onSubmit(toProduct(formValues)),
  })
  const descriptionLength = values.description.trim().length

  return (
    <form id={id} noValidate onSubmit={handleSubmit} className={`${vendorCard} mx-auto max-w-3xl space-y-8 p-5 sm:p-8`}>
      <section className="space-y-5">
        <h2 className={sectionTitle}>Information</h2>
        <FormField label="Product Name" placeholder="Enter product name" maxLength={PRODUCT_LIMITS.nameMax} {...fieldProps('name')} />
        <div>
          <label htmlFor="product-description" className="mb-2 block text-sm">Product Description</label>
          <textarea
            id="product-description"
            name="description"
            rows={5}
            value={values.description}
            onChange={(event) => setValue('description', event.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={`description-count${errors.description ? ' description-error' : ''}`}
            placeholder="What it is made of, how it fits, and how to care for it"
            className={`w-full resize-y rounded-md border bg-transparent px-4 py-3 text-base outline-none transition-colors duration-200 placeholder:text-muted focus:border-brand-light ${errors.description ? 'border-danger' : 'border-white/60'}`}
          />
          <div className="mt-1.5 flex justify-between gap-3 text-sm">
            <p id="description-error" className="text-danger">{errors.description}</p>
            <p id="description-count" className={`shrink-0 ${descriptionLength > PRODUCT_LIMITS.descriptionMax ? 'text-danger' : 'text-white/50'}`}>
              {descriptionLength}/{PRODUCT_LIMITS.descriptionMax}
            </p>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Price ($)" inputMode="decimal" placeholder="0.00" {...fieldProps('price')} />
          <FormField label="Category" options={CATEGORY_OPTIONS} placeholder="Select category" {...fieldProps('category')} />
          <FormField label="Quantity in stock" inputMode="numeric" placeholder="0" {...fieldProps('stock')} />
          <FormField label="Weight (grams)" inputMode="numeric" placeholder="e.g. 900" {...fieldProps('weight')} />
        </div>
      </section>

      <ImagePicker images={values.images} onChange={(images) => setValue('images', images)} error={errors.images} />

      <SizePicker
        sizeKind={values.sizeKind}
        sizes={values.sizes}
        error={errors.sizes}
        onChange={({ sizeKind, sizes }) => {
          setValue('sizeKind', sizeKind)
          setValue('sizes', sizes)
        }}
      />

      <section className="space-y-5">
        <h2 className={sectionTitle}>Product Discount <span className="text-sm font-normal text-white/55">(optional)</span></h2>
        <Toggle checked={values.hasDiscount} onChange={(on) => setValue('hasDiscount', on)} label="This product has a discount" />
        {values.hasDiscount && (
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Discount (%)" inputMode="numeric" placeholder={`1 to ${PRODUCT_LIMITS.discountMax}`} {...fieldProps('discount')} />
            <FormField label="Discount ends (optional)" type="date" min={todayInputValue()} {...fieldProps('discountEnds')} />
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className={sectionTitle}>Different Options</h2>
        <Toggle checked={values.mixDesign} onChange={(on) => setValue('mixDesign', on)} label="Mix Design Available" description="Shoppers can combine this product with your other products." />
        <Toggle checked={values.customDesign} onChange={(on) => setValue('customDesign', on)} label="Custom Design Available" description="Shoppers can send you a custom design request for it." />
        <Toggle checked={!values.hidden} onChange={(on) => setValue('hidden', !on)} label="Show in my shop" description="Turn off to keep it as a hidden draft." />
      </section>

      {error && <p role="alert" className="rounded-md border border-danger/60 bg-danger/10 px-4 py-3 text-sm text-[#ff9db5]">{error}</p>}
      <p className="text-center text-xs text-white/50">Saved in this browser only. The storefront does not change until products are connected.</p>
    </form>
  )
}
