// Ported from magicui.design/r/meteors (v4 syntax → Tailwind 3.4)
import React, { useEffect, useState } from 'react'
import { cn } from '../../lib/utils.js'

export const Meteors = ({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className,
}) => {
  const [styles, setStyles] = useState([])

  useEffect(() => {
    setStyles(
      [...new Array(number)].map(() => ({
        '--angle': -angle + 'deg',
        top: '-5%',
        left: `calc(0% + ${Math.floor(Math.random() * 600)}px)`,
        animationDelay: Math.random() * (maxDelay - minDelay) + minDelay + 's',
        animationDuration: Math.floor(Math.random() * (maxDuration - minDuration) + minDuration) + 's',
      })),
    )
  }, [number, minDelay, maxDelay, minDuration, maxDuration, angle])

  return (
    <>
      {styles.map((s, i) => (
        <span
          key={i}
          style={s}
          className={cn(
            'animate-meteor pointer-events-none absolute h-0.5 w-0.5 rounded-full bg-violet-400 shadow-[0_0_0_1px_rgba(124,58,237,0.1)]',
            className,
          )}
        >
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-[50px] -translate-y-1/2 bg-gradient-to-r from-violet-400 to-transparent" />
        </span>
      ))}
    </>
  )
}
