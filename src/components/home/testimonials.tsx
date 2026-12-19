import { prisma } from '@/lib/prisma'
import { Star, Quote } from 'lucide-react'

async function getTestimonials() {
  return prisma.testimonial.findMany({
    where: { isActive: true },
    take: 6,
    orderBy: { createdAt: 'desc' },
  })
}

export async function TestimonialsSection() {
  const testimonials = await getTestimonials()

  return (
    <section className="py-20 bg-gray-100 border-y border-gold-300/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <p className="text-gold-700 text-sm font-semibold tracking-widest uppercase mb-2">Client Stories</p>
          <h2 className="section-heading text-charcoal-900 mb-4">What Our Clients Say</h2>
          <div className="gold-divider mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-gold-300/60 rounded-sm p-6 hover:border-gold-500 hover:shadow-luxury transition-all duration-300"
            >
              <Quote className="w-8 h-8 text-gold-500/50 mb-4" />
              <p className="text-gray-700 text-sm leading-relaxed mb-6 italic">&ldquo;{t.content}&rdquo;</p>
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-gold-500 text-gold-500" />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center text-white font-bold text-sm">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-charcoal-900 font-semibold text-sm">{t.name}</p>
                  <p className="text-gray-500 text-xs">{t.role}{t.company ? ` · ${t.company}` : ''}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Google rating */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 bg-white border border-gold-300/60 rounded-full px-6 py-3 shadow-sm">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-gold-500 text-gold-500" />
              ))}
            </div>
            <span className="text-charcoal-900 font-semibold">4.9/5</span>
            <span className="text-gray-500 text-sm">from 200+ Google Reviews</span>
          </div>
        </div>
      </div>
    </section>
  )
}
