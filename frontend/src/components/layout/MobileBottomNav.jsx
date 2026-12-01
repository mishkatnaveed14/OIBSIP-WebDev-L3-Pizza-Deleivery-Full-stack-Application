import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function MobileBottomNav({ isDark }) {
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  const handleScroll = () => {
    const currentScrollY = window.scrollY
    const isScrollingDown = currentScrollY > lastScrollY
    const isScrollingUp = currentScrollY < lastScrollY

    setLastScrollY(currentScrollY)

    if (isScrollingDown) {
      setIsVisible(false)
    } else if (isScrollingUp) {
      setIsVisible(true)
    }
  }

  useEffect(() => {
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const themeClasses = isDark
    ? 'bg-charcoal-900 text-white'
    : 'bg-white border-t border-charcoal-200 dark:border-charcoal-700'

  const navItems = [
    { path: '/', label: 'Home', active: false },
    { path: '/menu', label: 'Menu', active: false },
    { path: '/build', label: 'Build', active: false },
    { path: '/orders', label: 'Orders', active: false },
    { path: '/profile', label: 'Profile', active: false }
  ]

  return (
    <motion.div
      className={`${themeClasses} fixed bottom-0 w-full z-50 dark:shadow-lg dark:shadow-xl transition-all duration-300 ease-in-out`}
      initial={{ y: 100 }}
      animate={{ y: isVisible ? 0 : -20, opacity: isVisible ? 1 : 0 }}
      exit={{ y: 100, opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="bg-white dark:bg-charcoal-900 border-t border-charcoal-200 dark:border-charcoal-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-14 px-3 sm:px-6">
            {navItems.map((item, index) => (
              <motion.button
                key={index}
                to={item.path}
                className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  item.active
                    ? 'bg-tomato-500 text-white'
                    : 'text-gray-600 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-300'
                }`}
                onClick={() => setIsVisible(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {item.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}