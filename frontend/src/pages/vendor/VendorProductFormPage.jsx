import { useState } from 'react'
import { generatePath, useNavigate, useParams } from 'react-router'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import ProductForm from '../../components/vendor-portal/ProductForm'
import { actionButton } from '../../components/vendor-portal/styles'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { useVendor } from '../../context/vendorContext'
import { PATHS } from '../../routes/paths'

const FORM_ID = 'product-form'
const STORAGE_FULL =
  'This browser has no room left to save it. Remove a photo or delete a product you no longer sell, then try again.'

/** Add Product without an id in the URL, Edit Product with one. */
export default function VendorProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getProduct, addProduct, updateProduct } = useVendor()
  const [error, setError] = useState('')
  const product = id ? getProduct(id) : null

  if (id && !product) return <VendorNotFound title="Product not found" backTo={PATHS.vendorProducts} />

  const backTo = id ? generatePath(PATHS.vendorProduct, { id }) : PATHS.vendorProducts

  const save = (data) => {
    const savedId = id ? (updateProduct(id, data) && id) : addProduct(data)
    if (!savedId) {
      setError(STORAGE_FULL)
      return
    }
    navigate(generatePath(PATHS.vendorProduct, { id: savedId }), { replace: true })
  }

  return (
    <div>
      <DetailsHeader title={id ? 'Edit Product' : 'Add Product'} subtitle={product?.name} backTo={backTo}>
        <button type="button" onClick={() => navigate(backTo)} className={`${actionButton} border border-brand-light/70 text-[#d9a8ff] hover:bg-white/5`}>
          Cancel
        </button>
        <button type="submit" form={FORM_ID} className={`${actionButton} bg-brand hover:bg-brand-hover`}>
          {id ? 'Save' : 'Upload'}
        </button>
      </DetailsHeader>
      <ProductForm key={id ?? 'new'} id={FORM_ID} product={product} onSubmit={save} error={error} />
    </div>
  )
}
