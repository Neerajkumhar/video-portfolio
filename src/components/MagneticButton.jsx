import { motion, useMotionValue, useSpring } from 'framer-motion'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js'

const BASE_CLASS = 'relative inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 text-sm font-medium tracking-[-0.01em] transition-all duration-300'

const VARIANTS = {
  primary: 'bg-ink text-white hover:bg-black/80 shadow-soft',
  outline: 'bg-white/60 text-ink border border-black/10 hover:bg-white hover:border-black/20 backdrop-blur-md',
  ghost: 'bg-transparent text-ink hover:bg-black/5 px-4',
}

export default function MagneticButton({
  as = 'button',
  href,
  onClick,
  variant = 'primary',
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const reducedMotion = usePrefersReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 240, damping: 18 })
  const springY = useSpring(y, { stiffness: 240, damping: 18 })

  const handleMove = (event) => {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * 0.12)
    y.set((event.clientY - rect.top - rect.height / 2) * 0.12)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  const Component = as === 'a' ? motion.a : motion.button
  const componentProps = as === 'a' ? { href } : { type, onClick }

  return (
    <Component
      {...componentProps}
      {...rest}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={reducedMotion ? undefined : { x: springX, y: springY }}
      className={`${BASE_CLASS} ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
    >
      {children}
    </Component>
  )
}
