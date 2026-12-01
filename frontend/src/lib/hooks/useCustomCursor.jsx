import { useState, useEffect } from 'react'

export function useCustomCursor() {
  const [isVisible, setIsVisible] = useState(true)
  const [cursorStyle, setCursorStyle] = useState({
    left: '0px',
    top: '0px',
    transform: 'none',
    pointerEvents: 'none',
    opacity: 1
  })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleMouseMove = (e) => {
      if (document.body.classList.contains('reduced-motion')) {
        setIsVisible(false)
        return
      }

      const x = e.clientX
      const y = e.clientY

      setCursorStyle({
        left: `${x}px`,
        top: `${y}px`,
        transform: `translate(${x - 20}px, ${y - 20}px) scale(${1 + Math.abs(x - window.innerWidth / 2) * 0.001})`,
        pointerEvents: 'none',
        opacity: 0.8
      })
    }

    const handleTouchStart = () => {
      setIsVisible(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('touchstart', handleTouchStart)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchstart', handleTouchStart)
    }
  }, [])

  return {
    isVisible,
    cursorStyle
  }
}