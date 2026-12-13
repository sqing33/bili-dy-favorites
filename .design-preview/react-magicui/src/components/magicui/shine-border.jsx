// Ported from magicui.design/r/shine-border
import * as React from 'react'
import { cn } from '../../lib/utils.js'

export function ShineBorder({ borderWidth = 1, duration = 14, shineColor = '#a78bfa', className, style, ...props }) {
  return (
    <div
      style={{
        '--duration': `${duration}s`,
        backgroundImage: `radial-gradient(transparent, transparent, ${
          Array.isArray(shineColor) ? shineColor.join(',') : shineColor
        }, transparent, transparent)`,
        backgroundSize: '300% 300%',
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
        padding: `${borderWidth}px`,
        ...style,
      }}
      className={cn(
        'pointer-events-none motion-safe:animate-shine absolute inset-0 rounded-[inherit] will-change-[background-position]',
        className,
      )}
      {...props}
    />
  )
}
