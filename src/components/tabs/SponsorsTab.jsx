import React from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { initialContent } from '../../data/initialContent.js';

export default function SponsorsTab({ content }) {
  const { sponsors = {}, sponsor_logos = [], meta = {} } = content;
  const spDefaults = initialContent.sponsors || {};
  const spData = { ...spDefaults, ...(sponsors || {}) };

  const benefits = Array.isArray(spData.benefits) ? spData.benefits : spDefaults.benefits || [];
  const introParagraphs = (spData.opportunity_intro || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const contactEmail = meta.email || 'ramsita@acropolis.in';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14 bg-white">

      {/* 1. Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            {spData.title || 'Sponsors and Partners'}
          </h1>
          {spData.pitch && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {spData.pitch}
            </p>
          )}
        </div>
      </div>

      {/* 2. Sponsorship Opportunities (Text on Left, Image on Right — IJAITR Format) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Column: Formatted Text Content */}
        <div className="lg:col-span-7 space-y-5 border-l-4 border-[#0C5B94] pl-6 sm:pl-8 py-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-brand-navy">
            {spData.opportunity_heading || 'Sponsorship Opportunities'}
          </h2>

          <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed text-justify">
            {introParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {benefits.length > 0 && (
            <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-slate-800">
              {benefits.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#77B232] shrink-0 mt-0.5" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          )}

          {spData.opportunity_closing && (
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed text-justify">
              {spData.opportunity_closing}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${contactEmail}?subject=RAMSITA 2028 Sponsorship Inquiry`}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#0A2540] hover:bg-slate-800 transition-colors shadow-xs"
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>Contact: {contactEmail}</span>
            </a>
          </div>
        </div>

        {/* Right Column: Sharp Image Frame */}
        <div className="lg:col-span-5 space-y-3">
          {spData.featured_image && (
            <div className="border border-slate-300 overflow-hidden relative shadow-md bg-slate-100">
              <img
                src={spData.featured_image}
                alt={spData.featured_caption || 'Sponsorship Opportunities'}
                className="w-full h-72 sm:h-80 object-cover block"
                onError={(e) => {
                  e.target.src = '/logo.png';
                }}
              />
              {spData.featured_caption && (
                <div className="bg-[#0A2540] text-white px-4 py-2.5 border-t-2 border-brand-green text-xs font-semibold">
                  {spData.featured_caption}
                </div>
              )}
            </div>
          )}
        </div>

      </section>

      {/* 3. Sponsors Continuous Sliding Image Slider (Re-implemented from Home Page) */}
      {sponsor_logos && sponsor_logos.length > 0 && (
        <section className="space-y-6">
          <div className="border-b-2 border-slate-200 pb-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-brand-navy">
              {spData.slider_heading || 'Sponsors'}
            </h2>
          </div>

          {/* Continuous 100% Seamless Gliding Marquee (Hover pauses scrolling) */}
          <div className="relative overflow-hidden w-full py-2 group">
            <div className="absolute left-0 inset-y-0 w-16 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
            <div className="absolute right-0 inset-y-0 w-16 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>

            <div className="flex w-max group-hover:[&_.animate-marquee-track]:[animation-play-state:paused]">
              {/* Track 1 */}
              <div className="animate-marquee-track flex items-center pr-6 gap-6 shrink-0">
                {sponsor_logos.map((sp, idx) => (
                  <div
                    key={`sp-track1-${sp.id || idx}`}
                    className="w-56 sm:w-64 h-28 sm:h-32 bg-white border border-slate-200 p-4 sm:p-5 flex items-center justify-center shrink-0 hover:border-[#0C5B94] hover:shadow-xs transition-all"
                    title={sp.name}
                  >
                    <img
                      src={sp.logo}
                      alt={sp.name}
                      className="max-h-16 sm:max-h-20 max-w-[85%] object-contain block"
                      onError={(e) => {
                        e.target.src = '/logo.png';
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Track 2 (Duplicate for seamless infinite loop) */}
              <div className="animate-marquee-track flex items-center pr-6 gap-6 shrink-0" aria-hidden="true">
                {sponsor_logos.map((sp, idx) => (
                  <div
                    key={`sp-track2-${sp.id || idx}`}
                    className="w-56 sm:w-64 h-28 sm:h-32 bg-white border border-slate-200 p-4 sm:p-5 flex items-center justify-center shrink-0 hover:border-[#0C5B94] hover:shadow-xs transition-all"
                    title={sp.name}
                  >
                    <img
                      src={sp.logo}
                      alt={sp.name}
                      className="max-h-16 sm:max-h-20 max-w-[85%] object-contain block"
                      onError={(e) => {
                        e.target.src = '/logo.png';
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
