import { useState, useMemo } from 'react'
import { useDesignSystemTheme } from '../lib/components/ui'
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

  const theme = useMemo(() => {
    const theme = useDesignSystemTheme()
    return {
      bg: theme.colorScheme['bg-primary'],
      text: theme.colorScheme['text-primary'],
      accent: theme.colorScheme['tomato'],
      success: theme.colorScheme['basil'],
      shadow: theme.colorScheme['shadow'],
      glow: theme.colorScheme['glow']
    }
  }, [isDark])

  return (
    <div className="min-h-screen bg-primary text-white">
      {/* Header with theme toggle */}
      <header className="p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">Pizza Delivery Design System</h1>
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
          <p className="text-gray-300">
            The design system features: tomato red (primary), cheese yellow (accent), basil green (success), cream (light), and charcoal (dark) with full light/dark mode support.
          </p>
        </div>

        {/* Theme preview */}
        <div className="bg-solid bg-charcoal-100 rounded-xl p-6 mb-8 shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-charcoal-800">Theme Preview</h2>
          <div className="flex justify-between items-center">
            <div className="w-1/2">
              <p className="text-lg">Light Mode</p>
              <div className="h-16 bg-cream rounded-lg shadow-sm p-2">
                <p className="text-lg font-bold">Welcome to Pizza Delivery</p>
                <p className="text-gray-600">Fresh, delicious pizzas made with love</p>
              </div>
            </div>
            <div className="w-1/2">
              <p className="text-lg">Dark Mode</p>
              <div className="h-16 bg-charcoal-900 rounded-lg shadow-lg p-2">
                <p className="text-lg font-bold">Welcome to Pizza Delivery</p>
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
                  <div className="w-12 h-12 bg-cheese-500 rounded-lg"></div>
                  <p className="ml-2">Cheese Yellow (Accent)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-basil-500 rounded-lg"></div>
                  <p className="ml-2">Basil Green (Success)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-cream-500 rounded-lg"></div>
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
          <h2 className="text-2xl font-bold mb-4 text-charcoal-800">Component Gallery</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Button */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Button Variants</h3>
              <Button variant="primary" size="small">Primary (Small)</Button>
              <Button variant="primary" size="medium">Primary (Medium)</Button>
              <Button variant="primary" size="large">Primary (Large)</Button>
              <Button variant="success" size="medium">Success</Button>
              <Button variant="accent" size="medium">Accent</Button>
              <Button variant="charcoal" size="medium" disabled>Disabled</Button>
              <Button variant="primary" loading size="medium">Loading</Button>
            </GlassCard>

            {/* Input */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Input Field</h3>
              <Input
                modelValue=""
                onChange={() => {}}
                label="Email Address"
                placeholder="Enter your email"
                error="Invalid email format"
                size="medium"
              />
              <Input
                modelValue=""
                onChange={() => {}}
                label="Password"
                placeholder="••••••••"
                type="password"
                size="medium"
              />
            </GlassCard>

            {/* GlassCard */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Glass Card</h3>
              <p className="text-gray-600">A card with subtle blur and translucent border</p>
            </GlassCard>

            {/* SolidCard */}
            <SolidCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Solid Card</h3>
              <p className="text-gray-600">Opaque card with shadow</p>
            </SolidCard>

            {/* TiltCard */}
            <TiltCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Tilt Card</h3>
              <p className="text-gray-600">3D tilt effect on hover</p>
              <div className="h-24 bg-charcoal-50 rounded-lg shadow-md p-4">
                <p className="text-gray-600">Hover over me to tilt!</p>
              </div>
            </TiltCard>

            {/* BentoGrid */}
            <BentoGrid className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Bento Grid</h3>
              <BentoGrid>
                <BentoItem>
                  <div className="bg-tomato-100 p-4 rounded-lg shadow-sm">
                    <h4 className="text-lg font-bold">Special Offer</h4>
                    <p className="text-gray-600">20% off all orders today</p>
                  </div>
                </BentoItem>
                <BentoItem>
                  <div className="bg-cheese-100 p-4 rounded-lg rounded-t-lg shadow-sm">
                    <h4 className="text-lg font-bold">Free Delivery</h4>
                    <p className="text-gray-600">Free delivery on orders over $30</p>
                  </div>
                </BentoItem>
                <BentoItem>
                  <div className="bg-basil-100 p-4 rounded-lg rounded-b-lg shadow-sm">
                    <h4 className="text-lg font-bold">Healthy Options</h4>
                    <p className="text-gray-600">Fresh salads and vegetables</p>
                  </div>
                </BentoItem>
              </BentoGrid>
            </BentoGrid>

            {/* Badge */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Badge</h3>
              <Badge variant="success">New</Badge>
              <Badge variant="accent">Premium</Badge>
              <Badge variant="charcoal">Featured</Badge>
            </GlassCard>

            {/* Modal */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Modal</h3>
              <Modal isOpen={false} onClose={() => setModalOpen(false)}>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold">Welcome!</h4>
                  <button onClick={() => setModalOpen(false)} className="text-gray-600 hover:text-gray-800">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="mt-4 p-6 bg-cream rounded-lg">
                  <p className="text-lg">This is a modal dialog.</p>
                  <p className="text-gray-600">You can add content here.</p>
                </div>
              </Modal>
            </GlassCard>

            {/* Drawer */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Drawer</h3>
              <Drawer isOpen={false} onClose={() => setModalOpen(false)}>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold">Menu</h4>
                  <button onClick={() => setModalOpen(false)} className="text-gray-600 hover:text-gray-800">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="mt-4 p-6 bg-charcoal-50 rounded-lg">
                  <p className="text-lg">Navigation menu items</p>
                  <p className="text-gray-600">You can add links here.</p>
                </div>
              </Drawer>
            </GlassCard>

            {/* Toast */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Toast</h3>
              <Toast message="Order confirmed!" variant="success" isOpen={true} onClose={() => setModalOpen(false)}>
                <button onClick={() => setModalOpen(false)} className="mt-2 text-sm font-medium hover:underline">
                  Close
                </button>
              </Toast>
            </GlassCard>

            {/* Skeleton */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Skeleton</h3>
              <Skeleton width="75%" height="1rem" className="mt-2" />
            </GlassCard>

            {/* Stepper */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Stepper</h3>
              <Stepper steps={steps} currentStep={step} onNext={() => setStep(step + 1)} />
            </GlassCard>

            {/* Tabs */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Tabs</h3>
              <Tabs
                tabs={['Overview', 'Details', 'Reviews']}
                activeTab={0}
                onChange={setStep}
              />
            </GlassCard>

            {/* Table */}
            <GlassCard className="p-6">
              <h3 className="text-xl font-semibold mb-2 text-charcoal-800">Table</h3>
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
        <footer className="mt-12 text-center text-sm text-charcoal-300 border-t border-charcoal-200 py-6">
          <p>© 2026 Pizza Delivery. All rights reserved.</p>
          <div className="mt-2 flex justify-center space-x-4">
            <a href="#" className="text-charcoal-300 hover:text-charcoal-500">Home</a>
            <a href="#" className="text-charcoal-300 hover:text-charcoal-500">Menu</a>
            <a href="#" className="text-charcoal-300 hover:text-charcoal-500">Orders</a>
            <a href="#" className="text-charcoal-300 hover:text-charcoal-500">Contact</a>
          </div>
        </footer>
      </main>

      {/* Theme toggle in footer for easy access */}
      <div className="fixed bottom-0 right-0 p-4 bg-charcoal-800/50 backdrop-blur-sm rounded-tl rounded-br">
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