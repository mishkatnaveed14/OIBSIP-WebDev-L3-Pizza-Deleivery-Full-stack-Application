import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

/** Theme Hook - manages light/dark mode with localStorage persistence */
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

  // Apply theme class to html element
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

/** Base Button Component with variants */
export function Button({ children, variant = 'primary', size = 'medium', disabled = false, loading = false, onClick, ...props }) {
  const variantClasses = {
    primary: 'bg-tomato-500 hover:bg-tomato-600 text-white',
    success: 'bg-basil-500 hover:bg-basil-600 text-white',
    accent: 'bg-cheese-400 hover:bg-cheese-500 text-charcoal',
    charcoal: 'bg-charcoal-500 hover:bg-charcoal-600 text-white',
  }

  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-base',
    large: 'px-6 py-3 text-lg',
  }

  return (
    <motion.button
      className={`${variantClasses[variant]} ${sizeClasses[size]} rounded-lg font-medium transition-all duration-200 ease-in-out ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${loading ? 'animate-pulse' : ''}`}
      whileHover={!disabled && !loading && { scale: 1.03 }}
      whileTap={!disabled && !loading && { scale: 0.97 }}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center">
          <span className="mr-2 animate-spin rounded-full h-4 w-4 border-2 border-transparent border-t-white border-b-white" />
          <span className="text-sm font-medium">{children}</span>
        </span>
      ) : (
        <span>{children}</span>
      )}
    </motion.button>
  )
}

/** Input Component with Floating Label */
export function Input({ modelValue, onChange, label, placeholder, type = 'text', size = 'medium', error, disabled = false, ...props }) {
  const inputClasses = [
    'block w-full',
    'rounded-lg',
    'border',
    'border-charcoal-300',
    'focus:border-tomato-500',
    'focus:ring-2',
    'focus:ring-tomato-500/20',
    'focus:outline-none',
    'text-sm',
    'leading-tight',
    'bg-white',
    'text-charcoal-900',
    'placeholder:text-charcoal-400',
    error ? 'border-charcoal-500 focus:border-charcoal-500' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className="relative">
      <input
        type={type}
        value={modelValue}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClasses}
        {...props}
      />
      <label
        htmlFor={label}
        className="absolute inset-y-0 left-3 text-xs font-medium text-charcoal-500 pointer-events-none transform -translate-y-1/2 top-1/2 transition-all duration-200"
      >
        {label}
      </label>
      {error && <p className="text-xs text-charcoal-500 mt-1">{error}</p>}
    </div>
  )
}

/** GlassCard Component with blur + translucent border */
export function GlassCard({ children, className = '', ...props }) {
  return (
    <motion.div
      className={`bg-white/80 backdrop-blur-sm border border-white/20 rounded-xl shadow-sm transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}

/** SolidCard Component - opaque with shadow */
export function SolidCard({ children, className = '', ...props }) {
  return (
    <motion.div
      className={`bg-white border border-white/30 rounded-xl shadow-md ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}

/** TiltCard Component with 3D tilt effect */
export function TiltCard({ children, className = '', ...props }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20
    setTilt({ x, y })
  }

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  return (
    <motion.div
      className={`bg-white border border-white/20 rounded-xl shadow-xl backdrop-blur-sm transition-all duration-500 ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      <div
        className="transition-transform duration-300"
        style={{
          transform: `perspective(1000px) rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </div>
    </motion.div>
  )
}

/** BentoGrid & BentoItem Components */
export function BentoGrid({ children, className = '' }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 ${className}`}>
      {children}
    </div>
  )
}

export function BentoItem({ children, className = '', ...props }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 transition-all duration-300 ${className}`} {...props}>
      {children}
    </div>
  )
}

/** Badge Component */
export function Badge({ children, variant = 'default', className = '', disabled = false }) {
  const variantClasses = {
    success: 'bg-basil-500 text-white',
    accent: 'bg-tomato-500 text-white',
    charcoal: 'bg-charcoal-500 text-white',
    default: 'bg-charcoal-200 text-charcoal-800',
  }

  return (
    <motion.span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${variantClasses[variant]} ${className} ${disabled ? 'opacity-50' : ''}`}
      whileHover={!disabled && { scale: 1.05 }}
    >
      {children}
    </motion.span>
  )
}

/** Modal Component */
export function Modal({ isOpen, onClose, children, title, ...props }) {
  const overlayClass = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm'

  return (
    <motion.div
      className={`${overlayClass} ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="z-50"
      {...props}
    >
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-600 hover:text-gray-800"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h3 className="text-xl font-semibold text-charcoal-900 mb-4">{title || 'Modal'}</h3>
        <div className="flex flex-col">{children}</div>
      </div>
    </motion.div>
  )
}

/** Drawer Component */
export function Drawer({ isOpen, onClose, children, className = '' }) {
  const overlayClass = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm'

  return (
    <motion.div
      className={`${overlayClass} ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="z-50"
    >
      <div className={`bg-white rounded-xl shadow-xl max-w-3xl w-full p-6 relative ${className}`}>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-600 hover:text-gray-800"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="flex-1">{children}</div>
      </div>
    </motion.div>
  )
}

/** Toast Component */
export function Toast({ message, variant = 'success', isOpen = true, onClose }) {
  const variantClasses = {
    success: 'bg-basil-500 text-white',
    error: 'bg-tomato-500 text-white',
    default: 'bg-charcoal-500 text-white',
  }

  return (
    <motion.div
      className={`fixed bottom-4 right-4 z-50 flex items-center p-3 rounded-lg shadow-md ${variantClasses[variant]}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="z-50"
    >
      {message}
      <button
        onClick={onClose}
        className="ml-2 text-sm font-medium hover:underline"
      >
        Close
      </button>
    </motion.div>
  )
}

/** Skeleton Component */
export function Skeleton({ width = '100%', height = '1rem', className = '' }) {
  return (
    <motion.div
      className={`bg-gray-300 rounded-lg h-${height} w-${width} ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full"
    />
  )
}

/** Stepper Component */
export function Stepper({ steps, currentStep, onNext }) {
  return (
    <div className="flex justify-between items-center mb-6">
      {steps.map((step, index) => (
        <motion.div
          key={index}
          className={`flex items-center gap-2 transition-all duration-300 ${
            index === currentStep ? 'opacity-100' : 'opacity-50'
          }`}
        >
          <div className={`w-8 h-8 rounded-full text-white flex items-center justify-center ${
            index === currentStep ? 'bg-tomato-500' : 'bg-charcoal-500'
          }`}>
            {index + 1}
          </div>
          <span className="text-sm font-medium">{step}</span>
        </motion.div>
      ))}
      <button
        onClick={() => onNext()}
        className="bg-tomato-500 text-white px-4 py-2 rounded-lg hover:bg-tomato-600 transition"
      >
        Next
      </button>
    </div>
  )
}

/** Tabs Component */
export function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="border-b border-charcoal-200">
      <div className="overflow-x-auto">
        <div className="border-b border-charcoal-200">
          {tabs.map((tab, index) => (
            <motion.button
              key={index}
              className={`px-4 py-2 text-sm font-medium transition-all duration-200 ${
                index === activeTab ? 'border-b-2 border-tomato-500 text-tomato-500' : 'border-b-0 text-charcoal-600'
              }`}
              onClick={() => onChange(index)}
            >
              {tab}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Table Component */
export function Table({ columns, data, className = '' }) {
  return (
    <div className={`border border-charcoal-200 rounded-lg overflow-x-auto ${className}`}>
      <table className="min-w-full divide-y divide-charcoal-200">
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th
                key={index}
                className="px-4 py-2 text-left text-xs font-medium text-charcoal-600 bg-charcoal-50"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index} className="divide-y divide-charcoal-200">
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="px-4 py-2 text-sm text-charcoal-800">
                  {col.accessor ? row[col.accessor] : row[col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}