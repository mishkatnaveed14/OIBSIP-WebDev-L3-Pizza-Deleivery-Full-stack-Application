import { useState } from 'react'
import { useDesignSystemTheme } from '../lib/components/useDesignSystemTheme'
import { Button } from '../lib/components/ui'
import { Input } from '../lib/components/ui'
import { GlassCard } from '../lib/components/ui'
import { SolidCard } from '../lib/components/ui'
import { TiltCard } from '../lib/components/ui'
import { BentoGrid } from '../lib/components/ui'
import { BentoItem } from '../lib/components/ui'
import { Badge } from '../lib/components/ui'
import { Modal } from '../lib/components/ui'
import { Drawer } from '../lib/components/ui'
import { Toast } from '../lib/components/ui'
import { Skeleton } from '../lib/components/ui'
import { Stepper } from '../lib/components/ui'
import { Tabs } from '../lib/components/ui'
import { Table } from '../lib/components/ui'

export default function DesignSystemPage() {
  const { isDark, toggleTheme } = useDesignSystemTheme()
  const [isModalOpen, setModalOpen] = useState(false)
  const [step, setStep] = useState(0)
  const steps = ['Welcome', 'Design System', 'Components', 'Layout', 'Final Preview']

  return (
    <div className="min-h-screen bg-white dark:bg-charcoal-900 text-charcoal-900 dark:text-white">
      {/* Header with theme toggle */}
      <header className="p-6 border-b border-charcoal-200 dark:border-charcoal-700">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold font-display">Pizza Delivery Design System</h1>
          <button
            onClick={toggleTheme}
            className="bg-charcoal-500 text-white px-4 py-2 rounded-lg hover:bg-charcoal-600 transition"
          >
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <p className="text-xl mb-4">
            Welcome to the Pizza Delivery Design System! This page demonstrates all UI components in both light and dark modes.
          </p>
          <p className="text-gray-600 dark:text-gray-300">
            The design system features: tomato red (primary), cheese yellow (accent), basil green (success), cream (light), and charcoal (dark) with full light/dark mode support.
          </p>
        </div>

        {/* Theme preview */}
        <div className="bg-white dark:bg-charcoal-800 rounded-xl p-6 mb-8 shadow-lg border border-charcoal-200 dark:border-charcoal-700">
          <h2 className="text-2xl font-bold mb-4 text-charcoal-900 dark:text-white">Theme Preview</h2>
          <div className="flex justify-between items-center">
            <div className="w-1/2">
              <p className="text-lg">Light Mode</p>
              <div className="h-16 bg-cream-100 rounded-lg shadow-sm p-4 border border-charcoal-200">
                <p className="text-lg font-bold text-charcoal-900">Welcome to Pizza Delivery</p>
                <p className="text-gray-600">Fresh, delicious pizzas made with love</p>
              </div>
            </div>
            <div className="w-1/2">
              <p className="text-lg">Dark Mode</p>
              <div className="h-16 bg-charcoal-900 rounded-lg shadow-lg p-4 border border-charcoal-700">
                <p className="text-lg font-bold text-white">Welcome to Pizza Delivery</p>
                <p className="text-gray-300">Fresh, delicious pizzas made with love</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <div className="w-1/2">
              <p className="text-lg">Color Palette</p>
              <div className="flex flex-col space-y-1">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-tomato-500 rounded-lg"></div>
                  <p className="ml-2">Tomato Red (Primary)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-cheese-400 rounded-lg"></div>
                  <p className="ml-2">Cheese Yellow (Accent)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-basil-500 rounded-lg"></div>
                  <p className="ml-2">Basil Green (Success)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-cream-100 rounded-lg border border-charcoal-200"></div>
                  <p className="ml-2">Cream (Light)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-charcoal-500 rounded-lg"></div>
                  <p className="ml-2">Charcoal (Dark)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Component Gallery */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 text-charcoal-900 dark:text-white">Component Gallery</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Button */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Button Variants</h3>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="small">Primary (Small)</Button>
                <Button variant="primary" size="medium">Primary (Medium)</Button>
                <Button variant="primary" size="large">Primary (Large)</Button>
                <Button variant="success" size="medium">Success</Button>
                <Button variant="accent" size="medium">Accent</Button>
                <Button variant="charcoal" size="medium" disabled>Disabled</Button>
                <Button variant="primary" loading size="medium">Loading</Button>
              </div>
            </GlassCard>

            {/* Input */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Input Field</h3>
              <div className="space-y-4">
                <Input
                  modelValue=""
                  onChange={() => {}}
                  label="Email Address"
                  placeholder="Enter your email"
                  error="Invalid email format"
                />
                <Input
                  modelValue=""
                  onChange={() => {}}
                  label="Password"
                  placeholder="••••••••"
                  type="password"
                />
              </div>
            </GlassCard>

            {/* GlassCard */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Glass Card</h3>
              <p className="text-gray-600 dark:text-gray-300">A card with subtle blur and translucent border</p>
            </GlassCard>

            {/* SolidCard */}
            <SolidCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Solid Card</h3>
              <p className="text-gray-600 dark:text-gray-300">Opaque card with shadow</p>
            </SolidCard>

            {/* TiltCard */}
            <TiltCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Tilt Card</h3>
              <p className="text-gray-600 dark:text-gray-300">3D tilt effect on hover</p>
              <div className="h-24 bg-charcoal-50 dark:bg-charcoal-800 rounded-lg shadow-md p-4 border border-charcoal-200 dark:border-charcoal-700">
                <p className="text-gray-600 dark:text-gray-300">Hover over me to tilt!</p>
              </div>
            </TiltCard>

            {/* BentoGrid */}
            <BentoGrid className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Bento Grid</h3>
              <BentoGrid>
                <BentoItem>
                  <div className="bg-tomato-50 p-4 rounded-lg shadow-sm border border-tomato-100">
                    <h4 className="text-lg font-bold text-charcoal-900 dark:text-white">Special Offer</h4>
                    <p className="text-gray-600 dark:text-gray-300">20% off all orders today</p>
                  </div>
                </BentoItem>
                <BentoItem>
                  <div className="bg-cheese-50 p-4 rounded-lg shadow-sm border border-cheese-100">
                    <h4 className="text-lg font-bold text-charcoal-900 dark:text-white">Free Delivery</h4>
                    <p className="text-gray-600 dark:text-gray-300">Free delivery on orders over $30</p>
                  </div>
                </BentoItem>
                <BentoItem>
                  <div className="bg-basil-50 p-4 rounded-lg shadow-sm border border-basil-100">
                    <h4 className="text-lg font-bold text-charcoal-900 dark:text-white">Healthy Options</h4>
                    <p className="text-gray-600 dark:text-gray-300">Fresh salads and vegetables</p>
                  </div>
                </BentoItem>
              </BentoGrid>
            </BentoGrid>

            {/* Badge */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Badge</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="success">New</Badge>
                <Badge variant="accent">Premium</Badge>
                <Badge variant="charcoal">Featured</Badge>
              </div>
            </GlassCard>

            {/* Modal */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Modal</h3>
              <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Welcome!">
                <div className="p-6 bg-white dark:bg-charcoal-800 rounded-lg">
                  <p className="text-lg">This is a modal dialog.</p>
                  <p className="text-gray-600 dark:text-gray-300 mt-2">You can add content here.</p>
                  <Button variant="primary" className="mt-4" onClick={() => setModalOpen(false)}>Close</Button>
                </div>
              </Modal>
              <Button variant="primary" onClick={() => setModalOpen(true)}>Open Modal</Button>
            </GlassCard>

            {/* Drawer */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Drawer</h3>
              <Drawer isOpen={isModalOpen} onClose={() => setModalOpen(false)}>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold text-charcoal-900 dark:text-white">Menu</h4>
                  <button onClick={() => setModalOpen(false)} className="text-gray-600 hover:text-gray-800 dark:hover:text-gray-200">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="p-6 bg-white dark:bg-charcoal-800 rounded-lg">
                  <p className="text-lg text-charcoal-900 dark:text-white">Navigation menu items</p>
                  <p className="text-gray-600 dark:text-gray-300 mt-2">You can add links here.</p>
                </div>
              </Drawer>
              <Button variant="primary" onClick={() => setModalOpen(true)}>Open Drawer</Button>
            </GlassCard>

            {/* Toast */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Toast</h3>
              <Button variant="primary" onClick={() => setModalOpen(true)}>Show Toast (demo)</Button>
              <Toast message="Order confirmed!" variant="success" isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
            </GlassCard>

            {/* Skeleton */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Skeleton</h3>
              <Skeleton width="75%" height="1rem" className="mt-2" />
            </GlassCard>

            {/* Stepper */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Stepper</h3>
              <Stepper steps={steps} currentStep={step} onNext={() => setStep((s) => Math.min(s + 1, steps.length - 1))} />
            </GlassCard>

            {/* Tabs */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Tabs</h3>
              <Tabs
                tabs={['Overview', 'Details', 'Reviews']}
                activeTab={step}
                onChange={setStep}
              />
            </GlassCard>

            {/* Table */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-900 dark:text-white">Table</h3>
              <Table
                columns={[
                  { header: 'Item', accessor: 'name' },
                  { header: 'Price', accessor: 'price' },
                  { header: 'Status', accessor: 'status' }
                ]}
                data={[
                  { name: 'Margherita', price: '$12', status: 'Delivered' },
                  { name: 'Pepperoni', price: '$15', status: 'Preparing' },
                  { name: 'Vegetarian', price: '$14', status: 'Delivered' }
                ]}
              />
            </GlassCard>
          </div>
        </div>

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
      </main>

      {/* Theme toggle in footer for easy access */}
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