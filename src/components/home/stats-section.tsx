'use client'

import { motion, useInView } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'

const stats = [
  { value: 500, suffix: '+', label: 'Properties Sold' },
  { value: 2000, suffix: '+', label: 'Happy Clients' },
  { value: 15, suffix: '+', label: 'Years Experience' },
  { value: 50, suffix: 'Cr+', label: 'Property Transacted' },
]

function AnimatedNumber({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const duration = 2000
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target])

  return (
    <span ref={ref} className="text-4xl md:text-5xl font-heading font-semibold text-charcoal-800">
      {count.toLocaleString()}
      <span className="text-gold-600">{suffix}</span>
    </span>
  )
}

export function StatsSection() {
  return (
    <section className="py-12 bg-gray-100 border-y border-gold-300/50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`text-center py-4 ${i > 0 ? 'md:border-l md:border-gold-300/60' : ''} ${i % 2 === 1 ? 'border-l border-gold-300/60 md:border-l' : ''}`}
            >
              <AnimatedNumber target={stat.value} suffix={stat.suffix} />
              <p className="text-gray-600 text-sm mt-2 tracking-wide">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
