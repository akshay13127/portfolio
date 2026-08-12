import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function CustomCursor() {
  const dotX  = useMotionValue(-100)
  const dotY  = useMotionValue(-100)
  const ringX = useSpring(useMotionValue(-100), { stiffness: 180, damping: 22 })
  const ringY = useSpring(useMotionValue(-100), { stiffness: 180, damping: 22 })
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      dotX.set(e.clientX - 4)
      dotY.set(e.clientY - 4)
      ringX.set(e.clientX - 18)
      ringY.set(e.clientY - 18)
    }
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('a,button,[data-hover]')) ringRef.current?.classList.add('hovered')
    }
    const onOut = () => ringRef.current?.classList.remove('hovered')

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseover', onOver)
    window.addEventListener('mouseout', onOut)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      window.removeEventListener('mouseout', onOut)
    }
  }, [dotX, dotY, ringX, ringY])

  return (
    <>
      <motion.div className="cursor-dot" style={{ x: dotX, y: dotY }} />
      <motion.div ref={ringRef} className="cursor-ring" style={{ x: ringX, y: ringY }} />
    </>
  )
}
