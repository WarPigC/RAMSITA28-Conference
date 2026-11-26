import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

export default function GalleryTab({ content }) {
  const { gallery = [] } = content;
  const [activeImageIndex, setActiveImageIndex] = useState(null);

  const openLightbox = (index) => {
    setActiveImageIndex(index);
  };

  const closeLightbox = () => {
    setActiveImageIndex(null);
  };

  const nextImage = (e) => {
    if (e) e.stopPropagation();
    if (activeImageIndex !== null && gallery.length > 0) {
      setActiveImageIndex((activeImageIndex + 1) % gallery.length);
    }
  };

  const prevImage = (e) => {
    if (e) e.stopPropagation();
    if (activeImageIndex !== null && gallery.length > 0) {
      setActiveImageIndex((activeImageIndex - 1 + gallery.length) % gallery.length);
    }
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeImageIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeImageIndex, gallery.length]);

  const currentPhoto = activeImageIndex !== null ? gallery[activeImageIndex] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 bg-white">

      {/* Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            Conference Photo Gallery
          </h1>
        </div>
      </div>

      {/* Structured Rectangular Photo Grid (No categories, sharp borders) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gallery.map((photo, idx) => (
          <div
            key={photo.id || idx}
            onClick={() => openLightbox(idx)}
            className="group relative bg-white border border-slate-300 overflow-hidden shadow-xs hover:border-brand-navy transition-all cursor-pointer"
          >
            <div className="h-64 overflow-hidden relative bg-slate-100">
              <img
                src={photo.image}
                alt={photo.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                <div className="text-white space-y-1">
                  <h4 className="text-sm font-bold">{photo.title}</h4>
                  {photo.caption && (
                    <p className="text-xs text-slate-300 line-clamp-2">{photo.caption}</p>
                  )}
                </div>
              </div>
              <div className="absolute top-3 right-3 p-2 bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-200">
              <span className="text-xs font-bold text-brand-navy truncate block">{photo.title}</span>
            </div>
          </div>
        ))}
      </div>

      {/* LIGHTBOX MODAL WITH NORMAL BLUR & SLIGHT DARK TINT */}
      {currentPhoto && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex flex-col items-center justify-between p-3 sm:p-5 gap-3"
        >
          {/* Top Control Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-7xl flex items-center justify-between text-white bg-black/55 backdrop-blur-sm px-4 py-2.5 border border-white/15 shrink-0"
          >
            <h3 className="text-base sm:text-lg font-bold truncate pr-4">
              {currentPhoto.title}
            </h3>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-semibold text-slate-300">
                {activeImageIndex + 1} / {gallery.length}
              </span>
              <button
                onClick={closeLightbox}
                className="p-2 bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                title="Close Lightbox (Esc)"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Center Image Stage with Flex Prev / Next Navigation (Zero overlap) */}
          <div className="w-full max-w-7xl flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-6">
            {/* Prev Arrow */}
            <button
              type="button"
              onClick={prevImage}
              className="shrink-0 p-2.5 sm:p-4 bg-black/70 hover:bg-black/90 text-white border border-white/25 shadow-lg transition-all cursor-pointer"
              title="Previous Photo (Left Arrow)"
            >
              <ChevronLeft className="w-7 h-7 sm:w-10 sm:h-10" strokeWidth={2.5} />
            </button>

            {/* Photo Container */}
            <div className="flex-1 min-w-0 h-full flex items-center justify-center">
              <img
                src={currentPhoto.image}
                alt={currentPhoto.title}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-full max-h-full max-w-full object-contain drop-shadow-2xl"
              />
            </div>

            {/* Next Arrow */}
            <button
              type="button"
              onClick={nextImage}
              className="shrink-0 p-2.5 sm:p-4 bg-black/70 hover:bg-black/90 text-white border border-white/25 shadow-lg transition-all cursor-pointer"
              title="Next Photo (Right Arrow)"
            >
              <ChevronRight className="w-7 h-7 sm:w-10 sm:h-10" strokeWidth={2.5} />
            </button>
          </div>

          {/* Bottom Caption Bar */}
          {currentPhoto.caption ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-7xl text-center text-xs sm:text-sm text-white bg-black/55 backdrop-blur-sm px-4 py-2.5 border border-white/15 shrink-0"
            >
              <p>{currentPhoto.caption}</p>
            </div>
          ) : (
            <div />
          )}
        </div>
      )}

    </div>
  );
}
