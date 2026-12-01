import { useEffect, useRef } from 'react'
import { AnimatePresence } from 'react-router-dom'
import { useDesignSystemTheme } from '../lib/hooks/useDesignSystemTheme'

export default function PublicLayout({ children }) {
  const [isDark, toggleTheme] = useDesignSystemTheme()
  const lastScrollY = useRef(0)

  // Scroll direction detection (optional, can be used for navbar animations)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Custom cursor handling
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (document.body.classList.contains('reduced-motion')) {
        return
      }

      const x = e.clientX
      const y = e.clientY

      document.documentElement.style.setProperty('--cursor-dot-x', x + 'px')
      document.documentElement.style.setProperty('--cursor-dot-y', y + 'px')
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('touchstart', () => {
      // Hide custom cursor on touch
    })

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-charcoal-900 text-charcoal-900 dark:text-white">
      {/* Header with GlassNavbar */}
      <header className="bg-white/80 dark:bg-charcoal-800/80 backdrop-blur-sm shadow-sm border-b border-charcoal-200 dark:border-charcoal-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0">
              <a href="/" className="flex items-center">
                <span className="text-2xl font-bold text-tomato-500 dark:text-tomato-300">Pizza</span>
                <span className="text-lg font-semibold text-gray-600 dark:text-gray-300">Delivery</span>
              </a>
            </div>

            <nav className="flex items-center space-x-6">
              <a href="/" className="text-gray-600 hover:text-tomato-500 dark:hover:text-tomato-300 dark:text-gray-300">Home</a>
              <a href="/menu" className="text-gray-600 hover:text-tomato-500 dark:hover:text-tomato-300 dark:text-gray-300">Menu</a>
              <a href="/build" className="text-gray-600 hover:text-tomato-500 dark:hover:text-tomato-300 dark:text-gray-300">Build</a>
              <a href="/orders" className="text-gray-600 hover:text-tomato-500 dark:hover:text-tomato-300 dark:text-gray-300">Orders</a>
              <a href="/profile" className="text-gray-600 hover:text-tomato-500 dark:hover:text-tomato-300 dark:text-gray-300">Profile</a>

              <button
                onClick={toggleTheme}
                className="bg-charcoal-500 text-white px-3 py-2 rounded-lg hover:bg-charcoal-600 transition"
              >
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main content with page transitions */}
      <main className="max-w-4xl mx-auto p-6">
        <AnimatePresence>
          {children}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-charcoal-200 dark:border-charcoal-700 py-6">
        <p>© 2026 Pizza Delivery. All rights reserved.</p>
        <div className="mt-2 flex justify-center space-x-4">
          <a href="#" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200">Home</a>
          <a href="#" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200">Menu</a>
          <a href="#" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200">Orders</a>
          <a href="#" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200">Contact</a>
        </div>
      </footer>

      {/* Theme toggle in footer */}
      <div className="fixed bottom-0 right-0 p-4 bg-charcoal-800/50 backdrop-blur-sm rounded-tl rounded-br dark:bg-white/50">
        <button
          onClick={toggleTheme}
          className="bg-tomato-500 text-white px-4 py-2 rounded-lg hover:bg-tomato-600 transition"
        >
          Toggle Theme
        </button>
      </div>
    </div>
  )
}