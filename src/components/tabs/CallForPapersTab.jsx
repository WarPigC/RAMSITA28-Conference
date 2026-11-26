import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  CheckCircle2,
  FileText,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Layers
} from 'lucide-react';
import { initialContent } from '../../data/initialContent.js';

export default function CallForPapersTab({ content }) {
  const { tracks = [], hero = {}, call_for_papers = {} } = content;
  const cfpDefaults = initialContent.call_for_papers || {};
  const cfp = { ...cfpDefaults, ...(call_for_papers || {}) };

  const [activeTrackId, setActiveTrackId] = useState(tracks[0]?.id || 'track-1');
  const [showChecklist, setShowChecklist] = useState(false);

  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];

  const headerBadges =
    Array.isArray(cfp.header_badges) && cfp.header_badges.length > 0
      ? cfp.header_badges
      : cfpDefaults.header_badges || [];

  const textSections =
    Array.isArray(cfp.text_sections) && cfp.text_sections.length > 0
      ? cfp.text_sections
      : cfpDefaults.text_sections || [];

  const resourceLinks =
    Array.isArray(cfp.links) && cfp.links.length > 0
      ? cfp.links
      : cfpDefaults.links || [];

  const guidelinesList =
    Array.isArray(cfp.guidelines) && cfp.guidelines.length > 0
      ? cfp.guidelines
      : cfpDefaults.guidelines || [];

  const streamBadges =
    Array.isArray(cfp.track_stream_badges) && cfp.track_stream_badges.length > 0
      ? cfp.track_stream_badges
      : cfpDefaults.track_stream_badges || [];

  const cmtUrl = cfp.cmt_url || hero.cmtLink || 'https://cmt3.research.microsoft.com';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 bg-white">

      {/* 1. Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-4xl space-y-3">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            {cfp.header_title || 'Call for Papers — RAMSITA 2028'}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {cfp.scope_intro}
          </p>
          {headerBadges.length > 0 && (
            <div className="pt-2 flex flex-wrap gap-2 text-xs font-semibold">
              {headerBadges.map((badge, idx) => (
                <span key={idx} className="bg-white/10 px-3 py-1 border border-white/20">
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Submission Portal Bar (Directly below Header) */}
      <div className="bg-brand-navy text-white p-6 sm:p-8 border-t-4 border-amber-400 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold font-heading">
            {cfp.submission_heading || 'Submit Paper via Microsoft CMT'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {cfp.secondary_btn_url && (
            <a
              href={cfp.secondary_btn_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3 px-5 text-xs font-bold uppercase tracking-wider text-brand-navy bg-white hover:bg-slate-100 transition-all shadow-sm"
            >
              <span>{cfp.secondary_btn_label || 'Open Best PhD Thesis Award Portal'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <a
            href={cmtUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 py-3 px-6 text-xs font-bold uppercase tracking-wider text-white bg-[#FF6600] hover:bg-[#E65C00] transition-all shadow-md"
          >
            <span>{cfp.submission_btn_label || 'Open Microsoft CMT Portal'}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* 3. Scope & Variable Categories (Text Sections matching Home page pattern) */}
      {textSections.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {textSections.map((sec, idx) => {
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

      {/* 4. Author Guidelines Section (Above Conference Tracks & Scope, downloadable & contained) */}
      <div className="bg-slate-50 border border-slate-300 p-6 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-brand-navy">
              <FileText className="w-5 h-5 text-[#0C5B94] shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold font-heading">
                {cfp.guidelines_heading || 'Author Guidelines & Instructions'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {cfp.guidelines_summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {cfp.guidelines_download_url && (
              <a
                href={cfp.guidelines_download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#0C5B94] hover:bg-[#094775] transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-emerald-300" />
                <span>{cfp.guidelines_download_label || 'Author Guidelines'}</span>
              </a>
            )}
            {cfp.camera_ready_url && (
              <a
                href={cfp.camera_ready_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-navy bg-white border border-slate-300 hover:border-brand-navy transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-brand-blue" />
                <span>{cfp.camera_ready_label || 'Camera-Ready Instructions'}</span>
              </a>
            )}
          </div>
        </div>

        {/* Optional Expandable Quick Checklist (Collapsed by default so rules stay unobtrusive) */}
        {guidelinesList.length > 0 && (
          <div className="pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowChecklist((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-blue hover:text-brand-navy cursor-pointer"
            >
              <span>{showChecklist ? 'Hide Submission Checklist' : 'View Submission Checklist'}</span>
              {showChecklist ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showChecklist && (
              <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 leading-relaxed animate-track-enter">
                {guidelinesList.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-3 border border-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* 5. Interactive Tracks Matrix (With Slide + Fade Animation) */}
      <div className="space-y-6">
        <div className="border-b-2 border-slate-200 pb-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-brand-navy">
            {cfp.tracks_heading || 'Conference Tracks & Scope'}
          </h2>
        </div>

        {/* Two-Column Track Selector (Left list, Right animated inspection) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-300 bg-white shadow-xs overflow-hidden">

          {/* Left Track List */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-300 divide-y divide-slate-200 bg-slate-50">
            {tracks.map((track) => {
              const isSelected = track.id === activeTrack?.id;
              return (
                <button
                  key={track.id}
                  onClick={() => setActiveTrackId(track.id)}
                  className={`w-full text-left p-4 sm:p-5 transition-all duration-200 flex items-start justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-l-4 border-brand-navy shadow-xs text-brand-navy font-bold'
                      : 'hover:bg-slate-100 text-slate-700 border-l-4 border-transparent'
                  }`}
                >
                  <div className="space-y-1">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider block transition-colors ${
                      isSelected ? 'text-brand-green' : 'text-slate-400'
                    }`}>
                      Track {track.number}
                    </span>
                    <h4 className="text-sm font-bold leading-snug">
                      {track.name}
                    </h4>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isSelected ? 'text-brand-navy translate-x-1' : 'text-slate-400'
                  }`} />
                </button>
              );
            })}
          </div>

          {/* Right Track Deep Dive (Keyed to trigger smooth fade + slide animation on every switch) */}
          <div className="lg:col-span-7 p-6 sm:p-8 bg-white">
            {activeTrack && (
              <div key={activeTrack.id} className="space-y-6 animate-track-enter">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 text-xs font-bold uppercase bg-brand-navy text-white">
                      Track {activeTrack.number}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black font-heading text-brand-navy">
                    {activeTrack.name}
                  </h3>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Topics of Interest & Coverage
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 border border-slate-200 text-justify">
                    {activeTrack.scope}
                  </p>
                </div>

                {streamBadges.length > 0 && (
                  <div className="border-t border-slate-200 pt-4 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Publication & Review Stream
                    </span>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {streamBadges.map((sb, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-800 px-3 py-1 font-semibold border border-slate-200">
                          {sb}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <a
                    href={cmtUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-brand-navy hover:bg-slate-800 transition-all shadow-xs"
                  >
                    <span>Submit Paper to Track {activeTrack.number}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* 6. Important Links & Templates (Single Unified Section) */}
      <div className="space-y-6">
        <div className="border-b-2 border-slate-200 pb-3">
          <h2 className="text-2xl font-extrabold font-heading text-brand-navy">
            {cfp.links_heading || 'Templates, Submission & Policy Links'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {resourceLinks.map((link, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-300 p-5 flex flex-col justify-between hover:border-brand-navy transition-all shadow-xs"
            >
              <div className="space-y-2">
                <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-brand-navy border border-slate-200">
                  {link.badge || link.type}
                </span>
                <h4 className="text-sm font-bold text-brand-navy">
                  {link.name}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {link.desc}
                </p>
              </div>

              <div className="pt-4 mt-2 border-t border-slate-100">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-navy uppercase tracking-wider"
                >
                  <span>Access</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
