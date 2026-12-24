import React, { createElement, useCallback } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion, useScroll, useSpring } from 'framer-motion'

export const SpotlightCard = ({
  children,
  className = '',
  style,
  as = 'div',
  onMouseMove,
  ...rest
}) => {
  const handleMouseMove = useCallback(
    (event) => {
      const rect = event.currentTarget.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 100
      const y = ((event.clientY - rect.top) / rect.height) * 100
      event.currentTarget.style.setProperty('--spot-x', `${x}%`)
      event.currentTarget.style.setProperty('--spot-y', `${y}%`)
      if (onMouseMove) onMouseMove(event)
    },
    [onMouseMove]
  )

  return createElement(
    as,
    {
      className: `glass-panel spotlight-card ${className}`.trim(),
      style,
      onMouseMove: handleMouseMove,
      ...rest
    },
    children
  )
}

export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 })

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <motion.div className="scroll-progress-bar" style={{ scaleX }} />
    </div>
  )
}

export const PageShell = ({ accent = 'emerald', children, className = '' }) => (
  <div className={`page-shell ${className}`.trim()} data-accent={accent}>
    <div className="page-ambient" aria-hidden="true" />
    {children}
  </div>
)
