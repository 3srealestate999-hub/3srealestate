import { getYouTubeId } from '@/lib/youtube'

export function PropertyTourVideo({ url, title }: { url: string; title: string }) {
  const id = getYouTubeId(url)
  if (!id) return null
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <h2 className="font-heading font-semibold text-xl text-charcoal-900 mb-4">Property Tour Video</h2>
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={`${title} - property tour`}
          className="absolute inset-0 w-full h-full border-0"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer"
        className="inline-block mt-3 text-sm text-gold-600 hover:text-gold-700">
        Watch on YouTube
      </a>
    </div>
  )
}
