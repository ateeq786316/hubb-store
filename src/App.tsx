import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import AnnouncementBar from './components/AnnouncementBar'
import Hero from './components/Hero'
import Categories from './components/Categories'
import Products from './components/Products'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import WhatsAppButton from './components/WhatsAppButton'
import Dashboard from './pages/Dashboard'
import OwnerLogin from './pages/OwnerLogin'
import { business } from './config/store'

function Storefront() {
  const [category, setCategory] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  return (
    <>
      <AnnouncementBar />
      <Navbar search={search} onSearch={setSearch} />
      <main>
        <Hero />
        <Categories onSelect={(c) => {
          setCategory(c)
          document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
        }} />
        <Products filterCategory={category} searchQuery={search} />
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen bg-ink-950 text-ivory-50 antialiased">
            <Routes>
              <Route path="/" element={<Storefront />} />
              <Route path="/dashboard/*" element={<Dashboard />} />
              <Route path={business.ownerPath} element={<OwnerLogin />} />
            </Routes>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
