import React from 'react';
import { Award, BookOpen, Layers } from 'lucide-react';
import { initialContent } from '../../data/initialContent.js';

export default function AboutUsTab({ content }) {
  const { about = {} } = content;
  const aboutDefaults = initialContent.about || {};
  const aboutData = { ...aboutDefaults, ...(about || {}) };

  const rankings = Array.isArray(aboutData.rankings) ? aboutData.rankings : [];
  const extraSections = Array.isArray(aboutData.extra_sections) ? aboutData.extra_sections : [];
  const extraImages = Array.isArray(aboutData.images) ? aboutData.images : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 bg-white">

      {/* 1. Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            {aboutData.heading || 'About Acropolis Institute (AITR)'}
          </h1>
          {aboutData.subtitle && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {aboutData.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* 2. Overview, Credentials & Main Campus Photo Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left: Overview & Rankings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-brand-navy">
              {aboutData.overview_heading || 'A Hub of Sustainable Innovation & Engineering Education'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed text-justify">
              {aboutData.overview}
            </p>
          </div>

          {/* Accolades (Sharp boxes) */}
          {rankings.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Institutional Accolades & Credentials
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {rankings.map((r, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 border border-slate-300 space-y-1">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-brand-green shrink-0" />
                      <h4 className="text-xs font-bold text-brand-navy">{r.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{r.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Featured Campus Image Frame */}
        <div className="lg:col-span-5 space-y-3">
          {aboutData.campus_image && (
            <div className="border border-slate-300 overflow-hidden relative shadow-md bg-slate-100">
              <img
                src={aboutData.campus_image}
                alt={aboutData.campus_caption || 'Acropolis Institute Campus'}
                className="w-full h-72 sm:h-80 object-cover"
              />
              {(aboutData.campus_badge || aboutData.campus_caption) && (
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-white">
                  {aboutData.campus_badge && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                      {aboutData.campus_badge}
                    </span>
                  )}
                  {aboutData.campus_caption && (
                    <h4 className="text-sm font-bold">{aboutData.campus_caption}</h4>
                  )}
                </div>
              )}
            </div>
          )}
          {aboutData.campus_footer && (
            <div className="p-3 bg-slate-50 border border-slate-200 text-[11px] text-slate-600 text-center">
              {aboutData.campus_footer}
            </div>
          )}
        </div>

      </div>

      {/* 3. Additional Variable Text Content Sections */}
      {extraSections.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {extraSections.map((sec, idx) => {
            const isGreen = sec.accent === 'green' || (!sec.accent && idx % 2 === 1);
            return (
              <div
                key={sec.id || idx}
                className={`border-l-4 ${
                  isGreen ? 'border-[#77B232]' : 'border-[#0C5B94]'
                } pl-6 sm:pl-8 py-2 space-y-3`}
              >
                <div className="flex items-center gap-2 text-brand-navy">
                  {isGreen ? (
                    <Layers className="w-5 h-5 text-[#77B232] shrink-0" />
                  ) : (
                    <BookOpen className="w-5 h-5 text-[#0C5B94] shrink-0" />
                  )}
                  <h2 className="text-xl sm:text-2xl font-bold font-heading uppercase tracking-wide">
                    {sec.heading}
                  </h2>
                </div>
                <p className="text-slate-700 text-sm leading-relaxed text-justify">
                  {sec.body}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {/* 4. Additional Institutional / Campus Images Grid */}
      {extraImages.length > 0 && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {extraImages.map((img, idx) => (
              <div
                key={img.id || idx}
                className="border border-slate-300 bg-white overflow-hidden shadow-xs group flex flex-col"
              >
                <div className="h-56 bg-slate-100 overflow-hidden relative">
                  <img
                    src={img.url}
                    alt={img.caption || img.title || `Campus Highlight ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {img.badge && (
                    <span className="absolute top-3 left-3 bg-[#0A2540] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5">
                      {img.badge}
                    </span>
                  )}
                </div>
                {(img.title || img.caption) && (
                  <div className="p-4 border-t border-slate-200 space-y-1">
                    {img.title && (
                      <h3 className="text-sm font-bold text-brand-navy">{img.title}</h3>
                    )}
                    {img.caption && (
                      <p className="text-xs text-slate-600 leading-relaxed">{img.caption}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
