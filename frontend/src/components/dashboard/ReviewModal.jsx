import { useState } from 'react'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'
import StarRating from './StarRating'

const textareaStyle =
  'mt-3 w-full resize-y rounded-lg border border-white/30 bg-black/40 px-4 py-3 text-sm outline-none placeholder:text-white/35 focus:border-brand-light'

/** Product rating, plus a driver rating for delivered orders. */
export default function ReviewModal({ open, onClose, withDriver, onSubmit }) {
  const [product, setProduct] = useState(0)
  const [productText, setProductText] = useState('')
  const [driver, setDriver] = useState(0)
  const [driverText, setDriverText] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!product) return setError('Rate the product first.')
    onSubmit({
      product,
      productText: productText.trim(),
      ...(withDriver && driver ? { driver, driverText: driverText.trim() } : {}),
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Product Rating">
      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <StarRating name="product-rating" label="Product rating" value={product} onChange={(next) => { setProduct(next); setError('') }} />
        <p className="mt-2 text-center text-xs text-brand-light">How satisfied are you with the product quality?</p>
        <textarea rows={3} aria-label="Product review" value={productText} onChange={(event) => setProductText(event.target.value)} placeholder="Write your review" className={textareaStyle} />
        {withDriver && (
          <>
            <h3 className="mt-6 text-center font-heading text-2xl font-medium">Driver Rating</h3>
            <div className="mt-3">
              <StarRating name="driver-rating" label="Driver rating" value={driver} onChange={setDriver} />
            </div>
            <p className="mt-2 text-center text-xs text-brand-light">How was your experience with the driver?</p>
            <textarea rows={3} aria-label="Driver review" value={driverText} onChange={(event) => setDriverText(event.target.value)} placeholder="Write your review" className={textareaStyle} />
          </>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <SubmitButton className="mt-6">Submit</SubmitButton>
      </form>
    </Modal>
  )
}
