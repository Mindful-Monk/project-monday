interface ThumbnailMarqueeProps {
  direction: 'left' | 'right';
}

/** Two identical strips make the loop seamless; share markup across both directions. */
export default function ThumbnailMarquee({ direction }: ThumbnailMarqueeProps) {
  const left = direction === 'left';
  const images = Array.from({ length: 10 }, (_, index) => `/showcaseImg/${left ? 'left' : 'down'}/${index + 1}.webp`);
  const shadowWidth = left ? 'md:w-72 w-20' : 'md:w-64 w-16';
  return (
    <div className={`relative w-full overflow-hidden ${left ? '' : 'mt-5'}`}>
      <div className={`absolute left-0 top-0 ${shadowWidth} h-full z-10 bg-linear-to-r from-black to-transparent pointer-events-none`} />
      <div className={`absolute right-0 top-0 ${shadowWidth} h-full z-10 bg-linear-to-l from-black to-transparent pointer-events-none`} />
      <div className="md:w-[calc(470px*10)] w-[calc(300px*10)] flex relative">
        {[0, 1].map(copy => (
          <div key={copy} aria-hidden={copy === 1 ? true : undefined} className={`flex min-w-[100%] ${left ? 'animate-infinite-scroll' : 'animate-infinite-scroll-opposite'}`}>
            {images.map((src, index) => (
              <div key={src} className="md:w-[470px] w-[300px] flex-shrink-0 px-2">
                <img src={src} alt={`Scroll item ${index + 1}`} loading="lazy" decoding="async" className="w-full border border-gray-900 h-auto object-cover shadow-black rounded-lg" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
