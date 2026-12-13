// Ported from magicui.design/r/animated-shiny-text
import { cn } from '../../lib/utils.js'

export const AnimatedShinyText = ({ children, className, shimmerWidth = 100, ...props }) => (
  <span
    style={{
      '--shiny-width': `${shimmerWidth}px`,
      backgroundImage: 'linear-gradient(90deg, transparent, rgba(124,58,237,.95) 50%, transparent)',
      backgroundSize: 'var(--shiny-width) 100%',
      backgroundRepeat: 'no-repeat',
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
    }}
    className={cn('animate-shiny-text mx-auto max-w-md text-violet-700/75', className)}
    {...props}
  >
    {children}
  </span>
)
