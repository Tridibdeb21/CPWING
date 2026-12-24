import { useEffect, useRef, useState } from 'react'

const ClickSparkles = () => {
  const [bursts, setBursts] = useState([])
  const nextId = useRef(0)

  useEffect(() => {
    const timers = new Set()
    const showSparkles = (event) => {
      if (event.detail === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const id = nextId.current + 1
      nextId.current = id
      const particles = Array.from({ length: 7 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 7 - Math.PI / 2
        const distance = 25 + Math.random() * 18
        return {
          index,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance
        }
      })

      setBursts((current) => [...current.slice(-5), { id, x: event.clientX, y: event.clientY, particles }])
      const timer = window.setTimeout(() => {
        setBursts((current) => current.filter((burst) => burst.id !== id))
        timers.delete(timer)
      }, 750)
      timers.add(timer)
    }

    document.addEventListener('click', showSparkles)
    return () => {
      document.removeEventListener('click', showSparkles)
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
    }
  }, [])

  return (
    <div className="click-sparkle-layer" aria-hidden="true">
      {bursts.map((burst) => (
        <span className="click-sparkle-burst" key={burst.id} style={{ left: burst.x, top: burst.y }}>
          <span className="click-sparkle-ring" />
          <span className="click-sparkle-center" />
          {burst.particles.map((particle) => (
            <span
              className={`click-sparkle-particle click-sparkle-particle-${particle.index % 3}`}
              key={particle.index}
              style={{ '--spark-x': `${particle.x}px`, '--spark-y': `${particle.y}px` }}
            />
          ))}
        </span>
      ))}
    </div>
  )
}

export default ClickSparkles
