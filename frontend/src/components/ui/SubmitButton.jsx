export default function SubmitButton({ children, className = '' }) {
  return (
    <button
      type="submit"
      className={`h-14 w-full cursor-pointer rounded-2xl bg-brand text-lg font-medium text-white transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:h-16 sm:text-xl ${className}`}
    >
      {children}
    </button>
  )
}
