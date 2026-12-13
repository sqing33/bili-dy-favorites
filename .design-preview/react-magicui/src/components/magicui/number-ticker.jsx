// Ported from magicui.design/r/number-ticker
import { useEffect, useRef } from 'react'
import { useInView, useMotionValue, useSpring } from 'motion/react'
import { cn } from '../../lib/utils.js'

export function NumberTicker({ value, startValue = 0, delay = 0, className, decimalPlaces = 0, ...props }) {
  const ref = useRef(null)
  const motionValue = useMotionValue(startValue)
  const springValue = useSpring(motionValue, { damping: 60, stiffness: 100 })
  const isInView = useInView(ref, { once: true, margin: '0px' })

  useEffect(() => {
    let timer = null
    if (isInView) {
      timer = setTimeout(() => motionValue.set(value), delay * 1000)
    }
    return () => timer !== null && clearTimeout(timer)
  }, [motionValue, isInView, delay, value])

  useEffect(
    () =>
      springValue.on('change', (latest) => {
        if (ref.current) {
          ref.current.textContent = Intl.NumberFormat('en-US', {
            minimumFractionDigits: decimalPlaces,
            maximumFractionDigits: decimalPlaces,
          }).format(Number(latest.toFixed(decimalPlaces)))
        }
      }),
    [springValue, decimalPlaces],
  )

  return (
    <span ref={ref} className={cn('inline-block tabular-nums tracking-wider', className)} {...props}>
      {startValue}
    </span>
  )
}
