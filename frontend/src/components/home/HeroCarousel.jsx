import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { HERO_SLIDES } from '../../data/heroSlides'

const AUTOPLAY_MS = 6000

const arrowStyle =
  'absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors duration-200 hover:bg-black/25 hover:text-white focus-visible:outline-2 focus-visible:outline-white'

export default function HeroCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = HERO_SLIDES.length

  const step = (offset) => setIndex((current) => (current + offset + count) % count)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [index, paused, count])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative grid h-full min-h-60 overflow-hidden rounded-sm lg:min-h-0"
    >
      {HERO_SLIDES.map((slide, slideIndex) => {
        const Title = slideIndex === 0 ? 'h1' : 'h2'
        return (
          <div
            key={slide.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slideIndex + 1} of ${count}`}
            inert={slideIndex !== index}
            style={{ backgroundImage: `radial-gradient(circle at 85% 30%, rgb(255 60 140 / 0.35), transparent 35%), ${slide.background}` }}
            className={`col-start-1 row-start-1 flex flex-col items-center px-11 pt-5 pb-10 text-center transition-opacity duration-500 ${
              slideIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <p className="bg-linear-to-r from-[#6fa8ff] to-[#d06bff] bg-clip-text text-lg font-medium text-transparent">
              Cartora
            </p>
            <Title className="font-heading text-2xl leading-tight font-medium sm:text-[30px]">
              {slide.title}
            </Title>
            <p className="mt-2.5 max-w-145 text-sm text-white/75">{slide.text}</p>
          </div>
        )
      })}

      <button type="button" onClick={() => step(-1)} aria-label="Previous slide" className={`${arrowStyle} left-1`}>
        <ChevronLeft aria-hidden="true" className="size-5" />
      </button>
      <button type="button" onClick={() => step(1)} aria-label="Next slide" className={`${arrowStyle} right-1`}>
        <ChevronRight aria-hidden="true" className="size-5" />
      </button>

      <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center">
        {HERO_SLIDES.map((slide, slideIndex) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setIndex(slideIndex)}
            aria-label={`Go to slide ${slideIndex + 1}`}
            aria-current={slideIndex === index ? 'true' : undefined}
            className="group inline-flex h-6 min-w-4 cursor-pointer items-center justify-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span
              className={`h-2 rounded-full transition-all duration-300 ${
                slideIndex === index ? 'w-5 bg-[#c400e0]' : 'w-2 bg-white/70 group-hover:bg-white'
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
