// Ported from magicui.design/r/border-beam
import { motion } from 'motion/react'
import { cn } from '../../lib/utils.js'

export const BorderBeam = ({
  className,
  size = 60,
  delay = 0,
  duration = 6,
  colorFrom = '#8b5cf6',
  colorTo = '#ec4899',
  reverse = false,
  initialOffset = 0,
  borderWidth = 1.5,
}) => (
  <div
    className="pointer-events-none absolute inset-0 rounded-[inherit]"
    style={{
      padding: `${borderWidth}px`,
      mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
      WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
      maskComposite: 'exclude',
      WebkitMaskComposite: 'xor',
    }}
  >
    <motion.div
      className={cn('absolute aspect-square', className)}
      style={{
        width: size,
        height: size,
        offsetPath: `rect(0 auto auto 0 round ${size}px)`,
        backgroundImage: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
      }}
      initial={{ offsetDistance: `${initialOffset}%` }}
      animate={{
        offsetDistance: reverse
          ? [`${100 - initialOffset}%`, `${-initialOffset}%`]
          : [`${initialOffset}%`, `${100 + initialOffset}%`],
      }}
      transition={{ repeat: Infinity, ease: 'linear', duration, delay: -delay }}
    />
  </div>
)
