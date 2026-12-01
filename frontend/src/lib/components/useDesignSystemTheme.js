import { useEffect, useState } from 'react'

export function useDesignSystemTheme() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('design-system-theme') === 'dark'
    }
    return false
  })

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark'
    setIsDark(prev => {
      localStorage.setItem('design-system-theme', newTheme)
      return !prev
    })
  }

  useEffect(() => {
    const html = document.documentElement
    if (isDark) {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
  }, [isDark])

  return {
    isDark,
    toggleTheme,
    colorScheme: isDark
      ? {
          '--bg-primary': 'var(--charcoal)',
          '--bg-secondary': 'var(--charcoal)',
          '--text-primary': 'var(--cream)',
          '--text-secondary': 'var(--cream)',
          '--accent': 'var(--cheese)',
          '--success': 'var(--basil)',
          '--shadow': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          '--glow': '0 0 0 3px rgba(0, 0, 0, 0.1)',
        }
      : {
          '--bg-primary': 'var(--cream)',
          '--bg-secondary': 'var(--cream)',
          '--text-primary': 'var(--charcoal)',
          '--text-secondary': 'var(--charcoal)',
          '--accent': 'var(--tomato)',
          '--success': 'var(--basil)',
          '--shadow': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          '--glow': '0 0 0 3px rgba(0, 0, 0, 0.1)',
        }
  }
}
