'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, MapPin, Home, Building2, TrendingUp, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'

const locations = ['Mohali', 'Chandigarh', 'Zirakpur', 'Kharar', 'New Chandigarh', 'Airport Road']
const propertyTypes = ['All Types', 'Kothi', 'Villa', 'Flat', 'Plot', 'Commercial', 'Luxury', 'Rental']

const fieldCls =
  'w-full bg-white border border-gold-300/60 rounded-sm py-3.5 text-charcoal-800 text-sm focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-400/40 transition-colors'

export function HeroSection() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('')
  const [selectedType, setSelectedType] = useState('All Types')
  const [purpose, setPurpose] = useState<'buy' | 'rent' | 'invest'>('buy')

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (searchQuery) params.set('search', searchQuery)
    if (selectedLocation) params.set('city', selectedLocation)
    if (selectedType !== 'All Types') params.set('type', selectedType.toUpperCase())
    if (purpose === 'rent') params.set('purpose', 'RENT')
    if (purpose === 'invest') params.set('purpose', 'INVESTMENT')
    router.push(`/properties?${params.toString()}`)
  }

  return (
    <section className="relative bg-gray-50 pt-20">
      {/* Daylight estate photograph */}
      <div className="relative h-[58vh] min-h-[380px] overflow-hidden">
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.2, ease: 'easeOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1920&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal-950/10 via-transparent to-gray-50/40" />
      </div>

      {/* Ivory card overlapping the photograph */}
      <div className="container mx-auto px-4 relative z-10 -mt-28 md:-mt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="max-w-4xl mx-auto bg-gray-50 border border-gold-300/60 rounded-sm shadow-luxury px-5 py-8 md:px-10 md:py-10 text-center"
        >
          <p className="text-gold-600 text-xs md:text-sm tracking-[0.35em] uppercase mb-4">
            Smart &bull; Secure &bull; Sophisticated
          </p>
          <h1 className="text-3xl md:text-5xl font-heading font-bold text-charcoal-800 leading-tight mb-4">
            Find Your <span className="italic text-gold-600">Dream Property</span> in Tricity
          </h1>
          <div className="mx-auto mb-5 h-px w-20 bg-gold-400" />
          <p className="text-gray-600 md:text-lg mb-8 max-w-2xl mx-auto">
            Refined kothis, villas, flats and investment properties in Mohali, Chandigarh,
            Zirakpur &amp; beyond.
          </p>

          {/* Purpose tabs */}
          <div className="flex justify-center gap-8 mb-5 border-b border-gold-300/40">
            {(['buy', 'rent', 'invest'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPurpose(p)}
                className={`pb-3 -mb-px text-sm font-medium tracking-wide border-b-2 transition-colors ${
                  purpose === p
                    ? 'border-gold-500 text-charcoal-800'
                    : 'border-transparent text-gray-500 hover:text-charcoal-700'
                }`}
              >
                {p === 'buy' && <><Home className="w-4 h-4 inline mr-1.5 -mt-0.5" />Buy</>}
                {p === 'rent' && <><Building2 className="w-4 h-4 inline mr-1.5 -mt-0.5" />Rent</>}
                {p === 'invest' && <><TrendingUp className="w-4 h-4 inline mr-1.5 -mt-0.5" />Invest</>}
              </button>
            ))}
          </div>

          {/* Search inputs */}
          <div className="flex flex-col md:flex-row gap-3 text-left">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-600" />
              <input
                type="text"
                placeholder="Search by locality, project..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className={`${fieldCls} pl-11 pr-4 placeholder-gray-400`}
              />
            </div>

            <div className="relative md:w-48">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-600" />
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className={`${fieldCls} pl-11 pr-8 appearance-none cursor-pointer`}
              >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative md:w-44">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className={`${fieldCls} px-4 appearance-none cursor-pointer`}
              >
                {propertyTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <button
              onClick={handleSearch}
              className="px-8 py-3.5 rounded-sm bg-charcoal-800 text-white text-sm font-semibold tracking-wide hover:bg-charcoal-700 hover:shadow-luxury active:scale-[0.98] transition-all whitespace-nowrap"
            >
              Search
            </button>
          </div>

          {/* Quick links */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-gray-500 text-sm">Popular:</span>
            {[
              'Kothis in Chandigarh',
              'Villas in New Chandigarh',
              'Flats in Mohali',
              'Plots in Kharar',
            ].map((tag) => (
              <button
                key={tag}
                onClick={() => router.push(`/properties?search=${encodeURIComponent(tag)}`)}
                className="px-4 py-1.5 bg-transparent hover:bg-gold-100 border border-gold-300/70 rounded-full text-charcoal-700 text-xs transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
