import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { CATEGORIES } from '../../data/categories'

const arrowStyle =
  'hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 transition-colors duration-200 hover:bg-brand focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-default disabled:bg-white/5 disabled:text-white/30 md:inline-flex'

export default function CategoryStrip() {
  const listRef = useRef(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })

  const updateEdges = () => {
    const { scrollLeft, scrollWidth, clientWidth } = listRef.current
    setEdges({
      atStart: scrollLeft <= 1,
      atEnd: scrollLeft + clientWidth >= scrollWidth - 1,
    })
  }

  useEffect(() => {
    const observer = new ResizeObserver(updateEdges)
    observer.observe(listRef.current)
    return () => observer.disconnect()
  }, [])

  const scroll = (direction) => {
    const list = listRef.current
    list.scrollBy({ left: direction * list.clientWidth * 0.7, behavior: 'smooth' })
  }

  return (
    <section aria-label="Shop by category" className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => scroll(-1)}
        disabled={edges.atStart}
        aria-label="Scroll categories left"
        className={arrowStyle}
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
      </button>

      <ul
        ref={listRef}
        onScroll={updateEdges}
        className="no-scrollbar flex min-w-0 flex-1 snap-x gap-4 overflow-x-auto py-1 lg:gap-14"
      >
        {CATEGORIES.map(({ slug, label, image }) => (
          <li key={slug} className="w-28 shrink-0 snap-start lg:w-38">
            <Link
              to={{ search: `?category=${slug}` }}
              preventScrollReset
              className="group flex flex-col items-center gap-3 rounded-2xl text-center text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:text-sm"
            >
              <span className="size-20 overflow-hidden rounded-3xl lg:size-25 lg:rounded-[32px]">
                <img
                  src={image}
                  alt=""
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none"
                />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => scroll(1)}
        disabled={edges.atEnd}
        aria-label="Scroll categories right"
        className={arrowStyle}
      >
        <ArrowRight aria-hidden="true" className="size-5" />
      </button>
    </section>
  )
}
