import React, { useState, useEffect, useRef } from 'react';
import {
  X, Save, FileText, CheckCircle2, Plus, Trash2,
  Image as ImageIcon, Users, Calendar, Sparkles,
  Layers, DollarSign, Upload, Loader2
} from 'lucide-react';
import { uploadImageToSupabase } from '../lib/supabaseClient.js';
import { initialContent } from '../data/initialContent.js';

function ImageUploadInput({ label, value, onChange, placeholder = "https://..." }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('File must be smaller than 10MB');
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const publicUrl = await uploadImageToSupabase(file);
      onChange(publicUrl);
    } catch (err) {
      console.error('Image upload failed:', err);
      setError('Upload failed. Please ensure file is valid.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-[10px] font-bold uppercase text-slate-500">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        {/* Thumbnail Preview */}
        {value ? (
          <div className="w-8 h-8 bg-slate-100 border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        ) : (
          <div className="w-8 h-8 bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-slate-400">
            <ImageIcon className="w-4 h-4" />
          </div>
        )}

        {/* Text URL Input */}
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-2.5 py-1.5 border border-slate-300 font-mono text-[11px] focus:outline-none focus:border-brand-navy"
        />

        {/* Upload Button */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#0C5B94] hover:bg-[#094775] text-white transition-colors shrink-0 disabled:opacity-50 cursor-pointer shadow-xs"
          title="Upload image from computer to Supabase"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-300" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5 text-emerald-300" />
              <span>Upload</span>
            </>
          )}
        </button>
      </div>
      {error && <p className="text-[10px] text-red-500 font-semibold">{error}</p>}
    </div>
  );
}

const PAGE_TO_EDITOR_TAB = {
  home: 'hero_intro',
  cfp: 'cfp',
  dates: 'dates',
  committees: 'committees',
  about: 'about',
  sponsors: 'sponsors',
  registration: 'registration',
  contact: 'contact',
  gallery: 'gallery',
};

export default function ContentEditorModal({ isOpen, onClose, content, onSave, currentPage = 'home' }) {
  const resolvedInitialTab = PAGE_TO_EDITOR_TAB[currentPage] || 'hero_intro';

  const [activeTab, setActiveTab] = useState(resolvedInitialTab);
  const [formData, setFormData] = useState(() => (content ? JSON.parse(JSON.stringify(content)) : {}));
  const [saveStatus, setSaveStatus] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const tabsContainerRef = useRef(null);
  const tabButtonRefs = useRef({});

  // Synchronize local form data and open the editor tab matching the active page
  useEffect(() => {
    if (isOpen) {
      if (content) {
        setFormData(JSON.parse(JSON.stringify(content)));
      }
      setActiveTab(PAGE_TO_EDITOR_TAB[currentPage] || 'hero_intro');
    }
  }, [isOpen, content, currentPage]);

  // Ensure the active editor tab button scrolls into view in the horizontal tab bar
  useEffect(() => {
    if (!isOpen) return;
    const btn = tabButtonRefs.current[activeTab];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [isOpen, activeTab]);

  // Enable horizontal mouse-wheel scrolling across the tabs bar without showing a scrollbar
  useEffect(() => {
    if (!isOpen) return;
    const el = tabsContainerRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      await onSave(formData);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper functions for adding items
  const addSpeaker = () => {
    const newSp = {
      id: `sp-${Date.now()}`,
      name: 'Dr. New Speaker',
      title: 'Distinguished Professor',
      institution: 'University / Institute Name',
      topic: 'Recent Advances in Intelligent Systems',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80'
    };
    setFormData({
      ...formData,
      speakers: [...(formData.speakers || []), newSp]
    });
  };

  const deleteSpeaker = (idx) => {
    const updated = [...(formData.speakers || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, speakers: updated });
  };

  const addNews = () => {
    const newNews = {
      id: `news-${Date.now()}`,
      date: 'New Announcement Date',
      category: 'General',
      title: 'New Conference Announcement',
      text: 'Description of the latest conference update or milestone.',
      image: '',
      link: '#'
    };
    setFormData({
      ...formData,
      latest_news: [...(formData.latest_news || []), newNews]
    });
  };

  const deleteNews = (idx) => {
    const updated = [...(formData.latest_news || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, latest_news: updated });
  };

  const addPreviousEvent = () => {
    const newEvent = {
      id: `pe-${Date.now()}`,
      year: '2025',
      title: 'RAMSITA 2025 Edition',
      subtitle: 'Conference Subtitle',
      desc: 'Conference description and summary of presentations.',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
      link: '#',
      stats: '150+ Papers • 10 Countries'
    };
    setFormData({
      ...formData,
      previous_events: [...(formData.previous_events || []), newEvent]
    });
  };

  const deletePreviousEvent = (idx) => {
    const updated = [...(formData.previous_events || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, previous_events: updated });
  };

  const addSponsorLogo = () => {
    const newSponsor = {
      id: `sl-${Date.now()}`,
      name: 'New Collaborator',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Springer_Nature_Logo.svg/512px-Springer_Nature_Logo.svg.png',
      tier: 'Technical Partner'
    };
    setFormData({
      ...formData,
      sponsor_logos: [...(formData.sponsor_logos || []), newSponsor]
    });
  };

  const deleteSponsorLogo = (idx) => {
    const updated = [...(formData.sponsor_logos || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, sponsor_logos: updated });
  };

  const addGalleryImage = () => {
    const newPhoto = {
      id: `g-${Date.now()}`,
      title: 'New Gallery Photo',
      category: 'Sessions',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
      caption: 'Photograph from the conference symposium.'
    };
    setFormData({
      ...formData,
      gallery: [...(formData.gallery || []), newPhoto]
    });
  };

  const deleteGalleryImage = (idx) => {
    const updated = [...(formData.gallery || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, gallery: updated });
  };

  // Helper getters & updaters for Call for Papers
  const cfpDefaults = initialContent.call_for_papers || {};
  const cfpData = { ...cfpDefaults, ...(formData.call_for_papers || {}) };

  const updateCfp = (patch) => {
    setFormData({
      ...formData,
      call_for_papers: { ...cfpData, ...patch }
    });
  };

  const addCfpTextSection = () => {
    const existing = cfpData.text_sections || [];
    const nextAccent = existing.length % 2 === 0 ? 'blue' : 'green';
    updateCfp({
      text_sections: [
        ...existing,
        {
          id: `cfp-sec-${Date.now()}`,
          heading: 'New Category Section',
          accent: nextAccent,
          body: 'Enter section details here...'
        }
      ]
    });
  };

  const deleteCfpTextSection = (idx) => {
    const updated = [...(cfpData.text_sections || [])];
    updated.splice(idx, 1);
    updateCfp({ text_sections: updated });
  };

  const addCfpLink = () => {
    const existing = cfpData.links || [];
    updateCfp({
      links: [
        ...existing,
        {
          name: 'New Author Resource',
          desc: 'Short description of the template, guideline, or policy link.',
          url: 'https://',
          type: 'link',
          badge: 'Resource'
        }
      ]
    });
  };

  const deleteCfpLink = (idx) => {
    const updated = [...(cfpData.links || [])];
    updated.splice(idx, 1);
    updateCfp({ links: updated });
  };

  const addTrack = () => {
    const existing = formData.tracks || [];
    const nextNum = String(existing.length + 1).padStart(2, '0');
    setFormData({
      ...formData,
      tracks: [
        ...existing,
        {
          id: `track-${Date.now()}`,
          number: nextNum,
          name: 'New Conference Track',
          scope: 'Topics of interest and thematic scope for this track.',
          color: 'from-blue-600 to-indigo-600'
        }
      ]
    });
  };

  const deleteTrack = (idx) => {
    const updated = [...(formData.tracks || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, tracks: updated });
  };

  const addImportantDate = () => {
    const existing = formData.important_dates || [];
    setFormData({
      ...formData,
      important_dates: [
        ...existing,
        {
          id: `d-${Date.now()}`,
          event: 'New Milestone Event',
          date: 'December 31, 2027',
          status: 'Auto',
          highlight: false
        }
      ]
    });
  };

  const deleteImportantDate = (idx) => {
    const updated = [...(formData.important_dates || [])];
    updated.splice(idx, 1);
    setFormData({ ...formData, important_dates: updated });
  };

  const COMMITTEE_CATEGORIES = [
    { key: 'chiefPatron', label: 'Chief Patron' },
    { key: 'patrons', label: 'Patrons' },
    { key: 'chairs', label: 'General Conference Chairs & Co-Chairs' },
    { key: 'steering', label: 'Steering Committee' },
    { key: 'advisoryInternational', label: 'International Advisory Board' },
    { key: 'advisoryNational', label: 'National Advisory Board' }
  ];

  const addCommitteeMember = (categoryKey) => {
    const existing = formData.committees?.[categoryKey] || [];
    setFormData({
      ...formData,
      committees: {
        ...(formData.committees || {}),
        [categoryKey]: [
          ...existing,
          { name: 'New Committee Member', role: '', affiliation: '' }
        ]
      }
    });
  };

  const deleteCommitteeMember = (categoryKey, idx) => {
    const updated = [...(formData.committees?.[categoryKey] || [])];
    updated.splice(idx, 1);
    setFormData({
      ...formData,
      committees: {
        ...(formData.committees || {}),
        [categoryKey]: updated
      }
    });
  };

  const regDefaults = initialContent.registration || {};
  const regData = { ...regDefaults, ...(formData.registration || {}) };

  const updateReg = (patch) => {
    setFormData({
      ...formData,
      registration: { ...regData, ...patch }
    });
  };

  const addFeeTier = () => {
    const existing = regData.fees || [];
    updateReg({
      fees: [
        ...existing,
        {
          id: `fee-${Date.now()}`,
          category: 'New Registration Category',
          inr: 5000,
          usd: 100,
          perks: ['Presentation Certificate', 'Access to Sessions']
        }
      ]
    });
  };

  const deleteFeeTier = (idx) => {
    const updated = [...(regData.fees || [])];
    updated.splice(idx, 1);
    updateReg({ fees: updated });
  };

  const aboutDefaults = initialContent.about || {};
  const aboutData = { ...aboutDefaults, ...(formData.about || {}) };

  const updateAbout = (patch) => {
    setFormData({
      ...formData,
      about: { ...aboutData, ...patch }
    });
  };

  const addAboutRanking = () => {
    const existing = aboutData.rankings || [];
    updateAbout({
      rankings: [
        ...existing,
        { title: 'New Accolade', desc: 'Details about accreditation or recognition.' }
      ]
    });
  };

  const deleteAboutRanking = (idx) => {
    const updated = [...(aboutData.rankings || [])];
    updated.splice(idx, 1);
    updateAbout({ rankings: updated });
  };

  const addAboutSection = () => {
    const existing = aboutData.extra_sections || [];
    const nextAccent = existing.length % 2 === 0 ? 'blue' : 'green';
    updateAbout({
      extra_sections: [
        ...existing,
        {
          id: `about-sec-${Date.now()}`,
          heading: 'New Information Block',
          accent: nextAccent,
          body: 'Add institution history, labs, facilities, or organizer details here.'
        }
      ]
    });
  };

  const deleteAboutSection = (idx) => {
    const updated = [...(aboutData.extra_sections || [])];
    updated.splice(idx, 1);
    updateAbout({ extra_sections: updated });
  };

  const addAboutImage = () => {
    const existing = aboutData.images || [];
    updateAbout({
      images: [
        ...existing,
        {
          id: `about-img-${Date.now()}`,
          title: 'Campus Highlight',
          badge: 'AITR Campus',
          url: '',
          caption: 'Description of the campus building, lab, or event space.'
        }
      ]
    });
  };

  const deleteAboutImage = (idx) => {
    const updated = [...(aboutData.images || [])];
    updated.splice(idx, 1);
    updateAbout({ images: updated });
  };

  const contactDefaults = initialContent.contact || {};
  const contactData = { ...contactDefaults, ...(formData.contact || {}) };

  const updateContact = (patch) => {
    const nextContact = { ...contactData, ...patch };
    const nextMeta = { ...(formData.meta || {}) };
    if (patch.email !== undefined) nextMeta.email = patch.email;
    if (patch.phone !== undefined) nextMeta.phone = patch.phone;
    if (patch.address !== undefined) nextMeta.location = patch.address;
    setFormData({
      ...formData,
      contact: nextContact,
      meta: nextMeta
    });
  };

  const tabs = [
    { id: 'hero_intro', label: 'Hero, Intro & Scope' },
    { id: 'speakers', label: 'Keynote Speakers' },
    { id: 'news', label: 'Latest News' },
    { id: 'prev_events', label: 'Other Events' },
    { id: 'sponsors', label: 'Sponsors' },
    { id: 'cfp', label: 'Call for Papers' },
    { id: 'tracks', label: 'Conference Tracks' },
    { id: 'dates', label: 'Important Dates' },
    { id: 'committees', label: 'Committees' },
    { id: 'registration', label: 'Registration & Fees' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'gallery', label: 'Gallery Photos' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-5xl w-full h-[90vh] max-h-[92vh] flex flex-col border border-slate-300 shadow-2xl overflow-hidden">

        {/* Modal Header (Sharp, academic deep navy) */}
        <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between bg-[#0A2540] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-green text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-heading">
                In-Website Content & Section Editor
              </h2>
              <p className="text-xs text-slate-300">
                Live modification of conference content with instant cloud synchronization
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Close Editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Navigation Tabs (Hidden scrollbar with mousewheel horizontal scroll) */}
        <div
          ref={tabsContainerRef}
          className="flex border-b border-slate-200 bg-slate-100 px-4 gap-1 overflow-x-auto text-xs font-bold uppercase tracking-wider shrink-0 select-none no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              ref={(el) => { tabButtonRefs.current[tab.id] = el; }}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-3 transition-colors whitespace-nowrap cursor-pointer border-b-2 shrink-0 ${activeTab === tab.id
                  ? 'border-brand-navy text-brand-navy bg-white font-black'
                  : 'border-transparent text-slate-600 hover:text-slate-900 font-semibold'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body (Scrolls internally without squishing header, tabs, or footer) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-8 space-y-6 bg-white text-xs">

          {/* 1. Hero, Intro & Scope */}
          {activeTab === 'hero_intro' && (
            <div className="space-y-8">

              {/* Hero Banner Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Hero Section (Main Banner)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Edition Line
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 3rd International Conference on"
                      value={formData.hero?.edition_label ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hero: { ...formData.hero, edition_label: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Acronym / Subtitle
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. (RAMSITA - 2028)"
                      value={formData.hero?.short_name ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hero: { ...formData.hero, short_name: e.target.value },
                          meta: { ...formData.meta, shortName: e.target.value.replace(/[()]/g, '').trim() }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy font-bold text-brand-green"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Full Conference Title
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Recent Advancement and Modernization in Sustainable Intelligent Technologies & Applications"
                    value={formData.hero?.title ?? ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hero: { ...formData.hero, title: e.target.value },
                        meta: { ...formData.meta, conferenceTitle: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy font-semibold resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Presentation Mode
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Organized in Hybrid Mode"
                      value={formData.hero?.mode ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hero: { ...formData.hero, mode: e.target.value },
                          meta: { ...formData.meta, mode: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Conference Dates
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. February 11–12, 2028"
                      value={formData.hero?.dates || formData.meta?.dates || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hero: { ...formData.hero, dates: e.target.value },
                          meta: { ...formData.meta, dates: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Organizing Institute
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Acropolis Institute of Technology and Research"
                      value={formData.hero?.organizer_name ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hero: { ...formData.hero, organizer_name: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Organizer Location
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. , Indore, MP, India"
                      value={formData.hero?.organizer_location ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hero: { ...formData.hero, organizer_location: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Microsoft CMT Submission Portal Link
                  </label>
                  <input
                    type="text"
                    placeholder="https://cmt3.research.microsoft.com"
                    value={formData.hero?.cmtLink || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hero: { ...formData.hero, cmtLink: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy font-mono text-xs"
                  />
                </div>
              </div>

              {/* Intro & Scope Callouts */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Welcome & Scope Callouts
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Intro Box Heading
                    </label>
                    <input
                      type="text"
                      value={formData.intro_scope?.intro_heading || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          intro_scope: { ...formData.intro_scope, intro_heading: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Scope Box Heading
                    </label>
                    <input
                      type="text"
                      value={formData.intro_scope?.scope_heading || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          intro_scope: { ...formData.intro_scope, scope_heading: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Intro Description
                    </label>
                    <textarea
                      rows={4}
                      value={formData.intro_scope?.intro_text || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          intro_scope: { ...formData.intro_scope, intro_text: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Scope Description
                    </label>
                    <textarea
                      rows={4}
                      value={formData.intro_scope?.scope_text || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          intro_scope: { ...formData.intro_scope, scope_text: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-brand-navy resize-none"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* 2. Keynote Speakers */}
          {activeTab === 'speakers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600 font-medium">
                  Manage eminent keynote speakers (appears on Home tab with fade transition):
                </p>
                <button
                  onClick={addSpeaker}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Speaker</span>
                </button>
              </div>

              <div className="space-y-3">
                {(formData.speakers || []).map((sp, idx) => (
                  <div key={sp.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-navy">Speaker #{idx + 1}</span>
                      <button
                        onClick={() => deleteSpeaker(idx)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        title="Delete Speaker"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Name</label>
                        <input
                          type="text"
                          value={sp.name}
                          onChange={(e) => {
                            const updated = [...formData.speakers];
                            updated[idx].name = e.target.value;
                            setFormData({ ...formData, speakers: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Title / Designation</label>
                        <input
                          type="text"
                          value={sp.title}
                          onChange={(e) => {
                            const updated = [...formData.speakers];
                            updated[idx].title = e.target.value;
                            setFormData({ ...formData, speakers: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Institution / Country</label>
                        <input
                          type="text"
                          value={sp.institution}
                          onChange={(e) => {
                            const updated = [...formData.speakers];
                            updated[idx].institution = e.target.value;
                            setFormData({ ...formData, speakers: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Session Topic Focus</label>
                        <input
                          type="text"
                          value={sp.topic}
                          onChange={(e) => {
                            const updated = [...formData.speakers];
                            updated[idx].topic = e.target.value;
                            setFormData({ ...formData, speakers: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-medium text-brand-blue"
                        />
                      </div>
                    </div>

                    <ImageUploadInput
                      label="Avatar Image URL"
                      value={sp.avatar}
                      onChange={(newUrl) => {
                        const updated = [...formData.speakers];
                        updated[idx].avatar = newUrl;
                        setFormData({ ...formData, speakers: updated });
                      }}
                      placeholder="https://... or upload photo"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Latest News */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600 font-medium">
                  Manage dispatches and announcements (formatted clean grid):
                </p>
                <button
                  onClick={addNews}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add News Item</span>
                </button>
              </div>

              <div className="space-y-3">
                {(formData.latest_news || []).map((news, idx) => (
                  <div key={news.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-navy">Dispatch #{idx + 1}</span>
                      <button
                        onClick={() => deleteNews(idx)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        title="Delete News"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Category</label>
                        <input
                          type="text"
                          value={news.category}
                          onChange={(e) => {
                            const updated = [...formData.latest_news];
                            updated[idx].category = e.target.value;
                            setFormData({ ...formData, latest_news: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Date</label>
                        <input
                          type="text"
                          value={news.date}
                          onChange={(e) => {
                            const updated = [...formData.latest_news];
                            updated[idx].date = e.target.value;
                            setFormData({ ...formData, latest_news: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Title</label>
                      <input
                        type="text"
                        value={news.title}
                        onChange={(e) => {
                          const updated = [...formData.latest_news];
                          updated[idx].title = e.target.value;
                          setFormData({ ...formData, latest_news: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Content Text</label>
                      <textarea
                        rows={2}
                        value={news.text}
                        onChange={(e) => {
                          const updated = [...formData.latest_news];
                          updated[idx].text = e.target.value;
                          setFormData({ ...formData, latest_news: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                      <div>
                        <ImageUploadInput
                          label="Optional Image URL"
                          value={news.image || ''}
                          onChange={(newUrl) => {
                            const updated = [...formData.latest_news];
                            updated[idx].image = newUrl;
                            setFormData({ ...formData, latest_news: updated });
                          }}
                          placeholder="https://... or upload image"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Portal Link URL</label>
                        <input
                          type="text"
                          value={news.link || ''}
                          onChange={(e) => {
                            const updated = [...formData.latest_news];
                            updated[idx].link = e.target.value;
                            setFormData({ ...formData, latest_news: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Other Events */}
          {activeTab === 'prev_events' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600 font-medium">
                  Manage other conference events and past editions (auto-slides on Home tab):
                </p>
                <button
                  onClick={addPreviousEvent}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Other Event</span>
                </button>
              </div>

              <div className="space-y-3">
                {(formData.previous_events || []).map((ev, idx) => (
                  <div key={ev.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-navy">{ev.year} Edition</span>
                      <button
                        onClick={() => deletePreviousEvent(idx)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Year</label>
                        <input
                          type="text"
                          value={ev.year}
                          onChange={(e) => {
                            const updated = [...formData.previous_events];
                            updated[idx].year = e.target.value;
                            setFormData({ ...formData, previous_events: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Title</label>
                        <input
                          type="text"
                          value={ev.title}
                          onChange={(e) => {
                            const updated = [...formData.previous_events];
                            updated[idx].title = e.target.value;
                            setFormData({ ...formData, previous_events: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Subtitle</label>
                      <input
                        type="text"
                        value={ev.subtitle}
                        onChange={(e) => {
                          const updated = [...formData.previous_events];
                          updated[idx].subtitle = e.target.value;
                          setFormData({ ...formData, previous_events: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Description</label>
                      <textarea
                        rows={2}
                        value={ev.desc}
                        onChange={(e) => {
                          const updated = [...formData.previous_events];
                          updated[idx].desc = e.target.value;
                          setFormData({ ...formData, previous_events: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Stats Badge</label>
                        <input
                          type="text"
                          value={ev.stats}
                          onChange={(e) => {
                            const updated = [...formData.previous_events];
                            updated[idx].stats = e.target.value;
                            setFormData({ ...formData, previous_events: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                      <div>
                        <ImageUploadInput
                          label="Image URL"
                          value={ev.image}
                          onChange={(newUrl) => {
                            const updated = [...formData.previous_events];
                            updated[idx].image = newUrl;
                            setFormData({ ...formData, previous_events: updated });
                          }}
                          placeholder="https://... or upload photo"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Optional Link (href)</label>
                        <input
                          type="text"
                          value={ev.link}
                          onChange={(e) => {
                            const updated = [...formData.previous_events];
                            updated[idx].link = e.target.value;
                            setFormData({ ...formData, previous_events: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Sponsors */}
          {activeTab === 'sponsors' && (
            <div className="space-y-8">
              {/* Header & Opportunities Content */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Sponsors Page Header & Sponsorship Opportunities
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={formData.sponsors?.title ?? initialContent.sponsors.title}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Header Subtitle / Pitch
                    </label>
                    <textarea
                      rows={2}
                      value={formData.sponsors?.pitch ?? initialContent.sponsors.pitch}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), pitch: e.target.value }
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Left Section Heading
                    </label>
                    <input
                      type="text"
                      value={formData.sponsors?.opportunity_heading ?? initialContent.sponsors.opportunity_heading}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), opportunity_heading: e.target.value }
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Slider Section Heading
                    </label>
                    <input
                      type="text"
                      value={formData.sponsors?.slider_heading ?? initialContent.sponsors.slider_heading}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), slider_heading: e.target.value }
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Opportunity Intro Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.sponsors?.opportunity_intro ?? initialContent.sponsors.opportunity_intro}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), opportunity_intro: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Visibility Bullet Points (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(formData.sponsors?.benefits ?? initialContent.sponsors.benefits ?? []).join('\n')}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sponsors: {
                          ...(initialContent.sponsors || {}),
                          ...(formData.sponsors || {}),
                          benefits: e.target.value.split('\n').filter(Boolean)
                        }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Closing Call-to-Action Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={formData.sponsors?.opportunity_closing ?? initialContent.sponsors.opportunity_closing}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), opportunity_closing: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 resize-none"
                  />
                </div>

                <div className="p-4 bg-white border border-slate-300 space-y-3">
                  <ImageUploadInput
                    label="Right-Side Feature Image"
                    value={formData.sponsors?.featured_image ?? initialContent.sponsors.featured_image}
                    onChange={(newUrl) =>
                      setFormData({
                        ...formData,
                        sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), featured_image: newUrl }
                      })
                    }
                    placeholder="https://... or upload image"
                  />
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">
                      Feature Image Caption (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.sponsors?.featured_caption ?? initialContent.sponsors.featured_caption ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sponsors: { ...(initialContent.sponsors || {}), ...(formData.sponsors || {}), featured_caption: e.target.value }
                        })
                      }
                      className="w-full px-2.5 py-1.5 border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              {/* Partner Logos Slider Items */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                      Sponsor & Collaborator Logo Slider
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Shared continuous marquee displayed on both Home & Sponsors pages:
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addSponsorLogo}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Sponsor Logo</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(formData.sponsor_logos || []).map((sp, idx) => (
                    <div key={sp.id || idx} className="bg-white p-4 border border-slate-300 flex items-center justify-between gap-4">
                      <div className="h-12 w-20 bg-slate-100 border border-slate-200 flex items-center justify-center p-1 shrink-0">
                        <img src={sp.logo} alt={sp.name} className="max-h-full max-w-full object-contain" onError={(e) => { e.target.src = '/logo.png'; }} />
                      </div>

                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Name</label>
                          <input
                            type="text"
                            value={sp.name}
                            onChange={(e) => {
                              const updated = [...formData.sponsor_logos];
                              updated[idx].name = e.target.value;
                              setFormData({ ...formData, sponsor_logos: updated });
                            }}
                            className="w-full px-2 py-1 border border-slate-300"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Tier / Role</label>
                          <input
                            type="text"
                            value={sp.tier}
                            onChange={(e) => {
                              const updated = [...formData.sponsor_logos];
                              updated[idx].tier = e.target.value;
                              setFormData({ ...formData, sponsor_logos: updated });
                            }}
                            className="w-full px-2 py-1 border border-slate-300"
                          />
                        </div>
                        <div className="sm:col-span-1">
                          <ImageUploadInput
                            label="Logo Image URL"
                            value={sp.logo}
                            onChange={(newUrl) => {
                              const updated = [...formData.sponsor_logos];
                              updated[idx].logo = newUrl;
                              setFormData({ ...formData, sponsor_logos: updated });
                            }}
                            placeholder="https://... or upload logo"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteSponsorLogo(idx)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer shrink-0"
                        title="Delete Sponsor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5B. Call for Papers (Full Page Content) */}
          {activeTab === 'cfp' && (
            <div className="space-y-8">

              {/* Header Banner */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Header Banner
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={cfpData.header_title ?? ''}
                      onChange={(e) => updateCfp({ header_title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Header Badges (One per line)
                    </label>
                    <textarea
                      rows={2}
                      value={(cfpData.header_badges || []).join('\n')}
                      onChange={(e) =>
                        updateCfp({
                          header_badges: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Header Subtitle / Intro Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={cfpData.scope_intro ?? ''}
                    onChange={(e) => updateCfp({ scope_intro: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 resize-none"
                  />
                </div>
              </div>

              {/* Submission Bar */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Submission Section
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Submission Heading
                    </label>
                    <input
                      type="text"
                      value={cfpData.submission_heading ?? ''}
                      onChange={(e) => updateCfp({ submission_heading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Primary Button Label
                    </label>
                    <input
                      type="text"
                      value={cfpData.submission_btn_label ?? ''}
                      onChange={(e) => updateCfp({ submission_btn_label: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      CMT Portal URL
                    </label>
                    <input
                      type="text"
                      value={cfpData.cmt_url ?? ''}
                      onChange={(e) => updateCfp({ cmt_url: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Optional Secondary Button Label (e.g. PhD Award Portal)
                    </label>
                    <input
                      type="text"
                      value={cfpData.secondary_btn_label ?? ''}
                      onChange={(e) => updateCfp({ secondary_btn_label: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Optional Secondary Button URL (leave empty to hide)
                    </label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={cfpData.secondary_btn_url ?? ''}
                      onChange={(e) => updateCfp({ secondary_btn_url: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* Scope & Variable Categories (Text Sections) */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Scope & Variable Text Categories
                  </h3>
                  <button
                    type="button"
                    onClick={addCfpTextSection}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Category Section</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(cfpData.text_sections || []).map((sec, idx) => (
                    <div key={sec.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold text-brand-navy">Section #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => deleteCfpTextSection(idx)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete Section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Category Heading</label>
                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(e) => {
                              const updated = [...(cfpData.text_sections || [])];
                              updated[idx] = { ...updated[idx], heading: e.target.value };
                              updateCfp({ text_sections: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Accent Border</label>
                          <select
                            value={sec.accent || 'blue'}
                            onChange={(e) => {
                              const updated = [...(cfpData.text_sections || [])];
                              updated[idx] = { ...updated[idx], accent: e.target.value };
                              updateCfp({ text_sections: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 bg-white font-semibold"
                          >
                            <option value="blue">Azure Blue</option>
                            <option value="green">Leaf Green</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Content Text</label>
                        <textarea
                          rows={3}
                          value={sec.body}
                          onChange={(e) => {
                            const updated = [...(cfpData.text_sections || [])];
                            updated[idx] = { ...updated[idx], body: e.target.value };
                            updateCfp({ text_sections: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 resize-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Author Guidelines Section */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Author Guidelines Section
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Guidelines Heading
                    </label>
                    <input
                      type="text"
                      value={cfpData.guidelines_heading ?? ''}
                      onChange={(e) => updateCfp({ guidelines_heading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Short Concise Summary
                    </label>
                    <textarea
                      rows={2}
                      value={cfpData.guidelines_summary ?? ''}
                      onChange={(e) => updateCfp({ guidelines_summary: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Author Guidelines File Label
                    </label>
                    <input
                      type="text"
                      value={cfpData.guidelines_download_label ?? ''}
                      onChange={(e) => updateCfp({ guidelines_download_label: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Author Guidelines Download URL (.pptx / .pdf)
                    </label>
                    <input
                      type="text"
                      value={cfpData.guidelines_download_url ?? ''}
                      onChange={(e) => updateCfp({ guidelines_download_url: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Camera-Ready Instructions Label
                    </label>
                    <input
                      type="text"
                      value={cfpData.camera_ready_label ?? ''}
                      onChange={(e) => updateCfp({ camera_ready_label: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Camera-Ready Instructions Download URL (.pdf)
                    </label>
                    <input
                      type="text"
                      value={cfpData.camera_ready_url ?? ''}
                      onChange={(e) => updateCfp({ camera_ready_url: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Collapsible Submission Checklist Items (One rule per line)
                  </label>
                  <textarea
                    rows={4}
                    value={(cfpData.guidelines || []).join('\n')}
                    onChange={(e) =>
                      updateCfp({
                        guidelines: e.target.value.split('\n').filter(Boolean)
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 resize-none"
                  />
                </div>
              </div>

              {/* Tracks Section Headings & Badges */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Tracks Section Metadata
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Tracks Section Heading
                    </label>
                    <input
                      type="text"
                      value={cfpData.tracks_heading ?? ''}
                      onChange={(e) => updateCfp({ tracks_heading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Track Stream Tags (One per line)
                    </label>
                    <textarea
                      rows={3}
                      value={(cfpData.track_stream_badges || []).join('\n')}
                      onChange={(e) =>
                        updateCfp({
                          track_stream_badges: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Important Links & Templates */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Important Links & Templates
                  </h3>
                  <button
                    type="button"
                    onClick={addCfpLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link Card</span>
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={cfpData.links_heading ?? ''}
                    onChange={(e) => updateCfp({ links_heading: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                  />
                </div>

                <div className="space-y-3">
                  {(cfpData.links || []).map((link, idx) => (
                    <div key={idx} className="bg-white p-4 border border-slate-300 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-brand-navy">Link #{idx + 1}: {link.name}</span>
                        <button
                          type="button"
                          onClick={() => deleteCfpLink(idx)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete Link"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Title</label>
                          <input
                            type="text"
                            value={link.name}
                            onChange={(e) => {
                              const updated = [...(cfpData.links || [])];
                              updated[idx] = { ...updated[idx], name: e.target.value };
                              updateCfp({ links: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Badge Tag</label>
                          <input
                            type="text"
                            value={link.badge || ''}
                            onChange={(e) => {
                              const updated = [...(cfpData.links || [])];
                              updated[idx] = { ...updated[idx], badge: e.target.value };
                              updateCfp({ links: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Description</label>
                        <input
                          type="text"
                          value={link.desc}
                          onChange={(e) => {
                            const updated = [...(cfpData.links || [])];
                            updated[idx] = { ...updated[idx], desc: e.target.value };
                            updateCfp({ links: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Target URL</label>
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) => {
                            const updated = [...(cfpData.links || [])];
                            updated[idx] = { ...updated[idx], url: e.target.value };
                            updateCfp({ links: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 6. Conference Tracks */}
          {activeTab === 'tracks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600 font-medium">
                  Modify official conference tracks and topical scopes:
                </p>
                <button
                  type="button"
                  onClick={addTrack}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Track</span>
                </button>
              </div>
              {(formData.tracks || []).map((track, idx) => (
                <div key={track.id || idx} className="p-4 bg-white border border-slate-300 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={track.number}
                      onChange={(e) => {
                        const updated = [...formData.tracks];
                        updated[idx].number = e.target.value;
                        setFormData({ ...formData, tracks: updated });
                      }}
                      className="w-16 text-center text-xs font-bold text-brand-navy bg-slate-100 px-2 py-1.5 border border-slate-200"
                      title="Track Number / Code"
                    />
                    <input
                      type="text"
                      value={track.name}
                      onChange={(e) => {
                        const updated = [...formData.tracks];
                        updated[idx].name = e.target.value;
                        setFormData({ ...formData, tracks: updated });
                      }}
                      className="flex-1 px-3 py-1.5 text-xs font-bold border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => deleteTrack(idx)}
                      className="text-red-500 hover:text-red-700 p-1 cursor-pointer shrink-0"
                      title="Delete Track"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={track.scope}
                    onChange={(e) => {
                      const updated = [...formData.tracks];
                      updated[idx].scope = e.target.value;
                      setFormData({ ...formData, tracks: updated });
                    }}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 text-slate-700 resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* 7. Important Dates */}
          {activeTab === 'dates' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Header Banner
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={formData.dates_meta?.heading ?? initialContent.dates_meta?.heading ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dates_meta: { ...(formData.dates_meta || initialContent.dates_meta), heading: e.target.value }
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Timezone / Submission Notice
                    </label>
                    <textarea
                      rows={2}
                      value={formData.dates_meta?.subtitle ?? initialContent.dates_meta?.subtitle ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dates_meta: { ...(formData.dates_meta || initialContent.dates_meta), subtitle: e.target.value }
                        })
                      }
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-600 font-medium">
                    Manage milestone events (automatically orders chronologically & updates the Eco-Roadmap):
                  </p>
                  <button
                    type="button"
                    onClick={addImportantDate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Milestone</span>
                  </button>
                </div>

                {(formData.important_dates || []).map((d, idx) => (
                  <div key={d.id || idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-3 bg-white border border-slate-300">
                    <input
                      type="text"
                      value={d.event}
                      placeholder="Milestone Event"
                      onChange={(e) => {
                        const updated = [...formData.important_dates];
                        updated[idx] = { ...updated[idx], event: e.target.value };
                        setFormData({ ...formData, important_dates: updated });
                      }}
                      className="flex-1 w-full px-3 py-1.5 text-xs font-semibold border border-slate-300"
                    />
                    <input
                      type="text"
                      value={d.date}
                      placeholder="e.g. December 15, 2027"
                      onChange={(e) => {
                        const updated = [...formData.important_dates];
                        updated[idx] = { ...updated[idx], date: e.target.value };
                        setFormData({ ...formData, important_dates: updated });
                      }}
                      className="w-full sm:w-44 px-3 py-1.5 text-xs font-medium border border-slate-300"
                    />
                    <select
                      value={d.status}
                      onChange={(e) => {
                        const updated = [...formData.important_dates];
                        updated[idx] = { ...updated[idx], status: e.target.value };
                        setFormData({ ...formData, important_dates: updated });
                      }}
                      className="w-full sm:w-32 px-2 py-1.5 text-xs font-bold border border-slate-300 bg-white"
                    >
                      <option value="Auto">Auto (by Date)</option>
                      <option value="Active">Active</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 px-2 py-1 bg-slate-50 border border-slate-200 cursor-pointer shrink-0 select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(d.highlight)}
                        onChange={(e) => {
                          const updated = [...formData.important_dates];
                          updated[idx] = { ...updated[idx], highlight: e.target.checked };
                          setFormData({ ...formData, important_dates: updated });
                        }}
                        className="accent-[#FF6600]"
                      />
                      <span>Crucial</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteImportantDate(idx)}
                      className="text-red-500 hover:text-red-700 p-1.5 cursor-pointer self-end sm:self-center shrink-0"
                      title="Delete Milestone"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7B. Committees */}
          {activeTab === 'committees' && (
            <div className="space-y-6">
              {COMMITTEE_CATEGORIES.map((cat) => {
                const members = formData.committees?.[cat.key] || [];
                return (
                  <div key={cat.key} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                        {cat.label}
                      </h3>
                      <button
                        type="button"
                        onClick={() => addCommitteeMember(cat.key)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-green text-white font-bold uppercase tracking-wider text-[10px] hover:bg-emerald-700 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Member</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {members.map((m, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-white border border-slate-300 items-center">
                          <input
                            type="text"
                            placeholder="Name"
                            value={m.name || ''}
                            onChange={(e) => {
                              const updated = [...members];
                              updated[idx] = { ...updated[idx], name: e.target.value };
                              setFormData({
                                ...formData,
                                committees: { ...(formData.committees || {}), [cat.key]: updated }
                              });
                            }}
                            className="sm:col-span-4 px-2.5 py-1.5 text-xs font-bold border border-slate-300"
                          />
                          <input
                            type="text"
                            placeholder="Role / Title (optional)"
                            value={m.role || ''}
                            onChange={(e) => {
                              const updated = [...members];
                              updated[idx] = { ...updated[idx], role: e.target.value };
                              setFormData({
                                ...formData,
                                committees: { ...(formData.committees || {}), [cat.key]: updated }
                              });
                            }}
                            className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-300"
                          />
                          <input
                            type="text"
                            placeholder="Affiliation / Institution"
                            value={m.affiliation || ''}
                            onChange={(e) => {
                              const updated = [...members];
                              updated[idx] = { ...updated[idx], affiliation: e.target.value };
                              setFormData({
                                ...formData,
                                committees: { ...(formData.committees || {}), [cat.key]: updated }
                              });
                            }}
                            className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-slate-300"
                          />
                          <button
                            type="button"
                            onClick={() => deleteCommitteeMember(cat.key, idx)}
                            className="sm:col-span-1 text-red-500 hover:text-red-700 p-1 cursor-pointer justify-self-end sm:justify-self-center"
                            title="Delete Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 8. Registration & Fees */}
          {activeTab === 'registration' && (
            <div className="space-y-8">

              {/* Header Banner */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Header Banner
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={regData.heading ?? ''}
                      onChange={(e) => updateReg({ heading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Header Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={regData.subtitle ?? ''}
                      onChange={(e) => updateReg({ subtitle: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section Header, Currency Toggle & Button Link */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Currency Bar & Register Button
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={regData.sectionTitle ?? ''}
                      onChange={(e) => updateReg({ sectionTitle: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      INR Tab Label
                    </label>
                    <input
                      type="text"
                      value={regData.inrLabel ?? ''}
                      onChange={(e) => updateReg({ inrLabel: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      USD Tab Label
                    </label>
                    <input
                      type="text"
                      value={regData.usdLabel ?? ''}
                      onChange={(e) => updateReg({ usdLabel: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      INR Card Subtitle
                    </label>
                    <input
                      type="text"
                      value={regData.inrSubtitle ?? ''}
                      onChange={(e) => updateReg({ inrSubtitle: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      USD Card Subtitle
                    </label>
                    <input
                      type="text"
                      value={regData.usdSubtitle ?? ''}
                      onChange={(e) => updateReg({ usdSubtitle: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Card CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={regData.ctaLabel ?? ''}
                      onChange={(e) => updateReg({ ctaLabel: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Registration Form URL
                    </label>
                    <input
                      type="text"
                      placeholder={formData.hero?.registrationLink || 'https://forms.gle/...'}
                      value={regData.registrationLink ?? ''}
                      onChange={(e) => updateReg({ registrationLink: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* Fee Cards */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Registration Fee Cards
                  </h3>
                  <button
                    type="button"
                    onClick={addFeeTier}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Fee Card</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(regData.fees || []).map((fee, idx) => (
                    <div key={fee.id || idx} className="p-4 bg-white border border-slate-300 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-brand-navy">Category {String(idx + 1).padStart(2, '0')}</span>
                        <button
                          type="button"
                          onClick={() => deleteFeeTier(idx)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete Fee Card"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-6">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Category Title</label>
                          <input
                            type="text"
                            value={fee.category}
                            onChange={(e) => {
                              const updated = [...(regData.fees || [])];
                              updated[idx] = { ...updated[idx], category: e.target.value };
                              updateReg({ fees: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">INR Amount (₹)</label>
                          <input
                            type="number"
                            value={fee.inr}
                            onChange={(e) => {
                              const updated = [...(regData.fees || [])];
                              updated[idx] = { ...updated[idx], inr: Number(e.target.value) };
                              updateReg({ fees: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-semibold"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">USD Amount ($)</label>
                          <input
                            type="number"
                            value={fee.usd}
                            onChange={(e) => {
                              const updated = [...(regData.fees || [])];
                              updated[idx] = { ...updated[idx], usd: Number(e.target.value) };
                              updateReg({ fees: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Included Perks / Features (One per line)</label>
                        <textarea
                          rows={3}
                          value={(fee.perks || []).join('\n')}
                          onChange={(e) => {
                            const updated = [...(regData.fees || [])];
                            updated[idx] = {
                              ...updated[idx],
                              perks: e.target.value.split('\n').filter(Boolean)
                            };
                            updateReg({ fees: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 resize-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guidelines & Notes */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Registration Guidelines & Notes
                </h3>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Notes Section Heading
                  </label>
                  <input
                    type="text"
                    value={regData.notesHeading ?? ''}
                    onChange={(e) => updateReg({ notesHeading: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Bulleted Policy Notes (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={(regData.notes || []).join('\n')}
                    onChange={(e) =>
                      updateReg({ notes: e.target.value.split('\n').filter(Boolean) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 text-xs resize-none"
                  />
                </div>
              </div>

              {/* Optional Bank & UPI Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Bank & UPI Payment Section (Optional)
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 border border-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(regData.showBankDetails)}
                      onChange={(e) => updateReg({ showBankDetails: e.target.checked })}
                      className="accent-brand-navy"
                    />
                    <span>Show on Registration Page</span>
                  </label>
                </div>

                {regData.showBankDetails && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white border border-slate-300">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Beneficiary Name</label>
                      <input
                        type="text"
                        value={regData.bank?.accountName ?? ''}
                        onChange={(e) => updateReg({ bank: { ...(regData.bank || {}), accountName: e.target.value } })}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Bank Name</label>
                      <input
                        type="text"
                        value={regData.bank?.bankName ?? ''}
                        onChange={(e) => updateReg({ bank: { ...(regData.bank || {}), bankName: e.target.value } })}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Branch</label>
                      <input
                        type="text"
                        value={regData.bank?.branch ?? ''}
                        onChange={(e) => updateReg({ bank: { ...(regData.bank || {}), branch: e.target.value } })}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Account Number</label>
                      <input
                        type="text"
                        value={regData.bank?.accountNumber ?? ''}
                        onChange={(e) => updateReg({ bank: { ...(regData.bank || {}), accountNumber: e.target.value } })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">IFSC Code</label>
                      <input
                        type="text"
                        value={regData.bank?.ifsc ?? ''}
                        onChange={(e) => updateReg({ bank: { ...(regData.bank || {}), ifsc: e.target.value } })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">UPI ID</label>
                      <input
                        type="text"
                        value={regData.bank?.upiId ?? ''}
                        onChange={(e) => updateReg({ bank: { ...(regData.bank || {}), upiId: e.target.value } })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 8B. About Us */}
          {activeTab === 'about' && (
            <div className="space-y-8">

              {/* Header Banner */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Header Banner
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={aboutData.heading ?? ''}
                      onChange={(e) => updateAbout({ heading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Header Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={aboutData.subtitle ?? ''}
                      onChange={(e) => updateAbout({ subtitle: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Overview & Main Campus Image */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Institutional Overview & Featured Campus Photo
                </h3>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Overview Heading
                  </label>
                  <input
                    type="text"
                    value={aboutData.overview_heading ?? ''}
                    onChange={(e) => updateAbout({ overview_heading: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Overview Paragraph
                  </label>
                  <textarea
                    rows={4}
                    value={aboutData.overview ?? ''}
                    onChange={(e) => updateAbout({ overview: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 resize-none"
                  />
                </div>

                <div className="p-4 bg-white border border-slate-300 space-y-3">
                  <ImageUploadInput
                    label="Featured Campus Image"
                    value={aboutData.campus_image ?? ''}
                    onChange={(newUrl) => updateAbout({ campus_image: newUrl })}
                    placeholder="https://... or upload campus photo"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Image Overlay Badge</label>
                      <input
                        type="text"
                        value={aboutData.campus_badge ?? ''}
                        onChange={(e) => updateAbout({ campus_badge: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Image Caption</label>
                      <input
                        type="text"
                        value={aboutData.campus_caption ?? ''}
                        onChange={(e) => updateAbout({ campus_caption: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Accreditation Footer Line</label>
                      <input
                        type="text"
                        value={aboutData.campus_footer ?? ''}
                        onChange={(e) => updateAbout({ campus_footer: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Accolades & Credentials */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Institutional Accolades & Credentials
                  </h3>
                  <button
                    type="button"
                    onClick={addAboutRanking}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Accolade</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(aboutData.rankings || []).map((r, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 bg-white border border-slate-300 items-center">
                      <input
                        type="text"
                        placeholder="Title"
                        value={r.title || ''}
                        onChange={(e) => {
                          const updated = [...(aboutData.rankings || [])];
                          updated[idx] = { ...updated[idx], title: e.target.value };
                          updateAbout({ rankings: updated });
                        }}
                        className="sm:col-span-4 px-2.5 py-1.5 text-xs font-bold border border-slate-300"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={r.desc || ''}
                        onChange={(e) => {
                          const updated = [...(aboutData.rankings || [])];
                          updated[idx] = { ...updated[idx], desc: e.target.value };
                          updateAbout({ rankings: updated });
                        }}
                        className="sm:col-span-7 px-2.5 py-1.5 text-xs border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => deleteAboutRanking(idx)}
                        className="sm:col-span-1 text-red-500 hover:text-red-700 p-1 cursor-pointer justify-self-end sm:justify-self-center"
                        title="Delete Accolade"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Text Content Sections */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Additional Text Content Sections
                  </h3>
                  <button
                    type="button"
                    onClick={addAboutSection}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Text Section</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(aboutData.extra_sections || []).map((sec, idx) => (
                    <div key={sec.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-brand-navy">Text Section #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => deleteAboutSection(idx)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete Text Section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Section Heading</label>
                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(e) => {
                              const updated = [...(aboutData.extra_sections || [])];
                              updated[idx] = { ...updated[idx], heading: e.target.value };
                              updateAbout({ extra_sections: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Accent Border</label>
                          <select
                            value={sec.accent || 'blue'}
                            onChange={(e) => {
                              const updated = [...(aboutData.extra_sections || [])];
                              updated[idx] = { ...updated[idx], accent: e.target.value };
                              updateAbout({ extra_sections: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 bg-white font-semibold"
                          >
                            <option value="blue">Azure Blue</option>
                            <option value="green">Leaf Green</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Content Text</label>
                        <textarea
                          rows={3}
                          value={sec.body}
                          onChange={(e) => {
                            const updated = [...(aboutData.extra_sections || [])];
                            updated[idx] = { ...updated[idx], body: e.target.value };
                            updateAbout({ extra_sections: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 resize-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Images */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Additional Campus & Event Images
                  </h3>
                  <button
                    type="button"
                    onClick={addAboutImage}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Image</span>
                  </button>
                </div>

                {(aboutData.images || []).length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 bg-slate-50 border border-slate-200">
                    No extra images added yet. Click &quot;Add Image&quot; above to upload or link campus photographs.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {(aboutData.images || []).map((img, idx) => (
                      <div key={img.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-brand-navy">Image #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => deleteAboutImage(idx)}
                            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                            title="Delete Image"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Title</label>
                            <input
                              type="text"
                              value={img.title || ''}
                              onChange={(e) => {
                                const updated = [...(aboutData.images || [])];
                                updated[idx] = { ...updated[idx], title: e.target.value };
                                updateAbout({ images: updated });
                              }}
                              className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Badge Tag (Optional)</label>
                            <input
                              type="text"
                              value={img.badge || ''}
                              onChange={(e) => {
                                const updated = [...(aboutData.images || [])];
                                updated[idx] = { ...updated[idx], badge: e.target.value };
                                updateAbout({ images: updated });
                              }}
                              className="w-full px-2.5 py-1.5 border border-slate-300"
                            />
                          </div>
                        </div>

                        <ImageUploadInput
                          label="Image URL / Upload"
                          value={img.url || ''}
                          onChange={(newUrl) => {
                            const updated = [...(aboutData.images || [])];
                            updated[idx] = { ...updated[idx], url: newUrl };
                            updateAbout({ images: updated });
                          }}
                          placeholder="https://... or upload photo"
                        />

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Caption (Optional)</label>
                          <input
                            type="text"
                            value={img.caption || ''}
                            onChange={(e) => {
                              const updated = [...(aboutData.images || [])];
                              updated[idx] = { ...updated[idx], caption: e.target.value };
                              updateAbout({ images: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 8C. Contact Us */}
          {activeTab === 'contact' && (
            <div className="space-y-8">

              {/* Header Banner */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Header Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={contactData.heading ?? ''}
                      onChange={(e) => updateContact({ heading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Details Card Heading
                    </label>
                    <input
                      type="text"
                      value={contactData.detailsHeading ?? ''}
                      onChange={(e) => updateContact({ detailsHeading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Official Conference Email
                    </label>
                    <input
                      type="text"
                      value={contactData.email ?? formData.meta?.email ?? ''}
                      onChange={(e) => updateContact({ email: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Helpline Numbers
                    </label>
                    <input
                      type="text"
                      value={contactData.phone ?? formData.meta?.phone ?? ''}
                      onChange={(e) => updateContact({ phone: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Organizing Host Departments
                  </label>
                  <input
                    type="text"
                    value={contactData.departments ?? ''}
                    onChange={(e) => updateContact({ departments: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Campus Address
                  </label>
                  <textarea
                    rows={2}
                    value={contactData.address ?? formData.meta?.location ?? ''}
                    onChange={(e) => updateContact({ address: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 resize-none"
                  />
                </div>
              </div>

              {/* Additional Contact Fields */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                    Additional Contact Fields
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateContact({
                        extraFields: [
                          ...(contactData.extraFields || []),
                          {
                            id: `cf-${Date.now()}`,
                            label: 'New Contact Point',
                            value: '',
                            icon: 'user',
                            href: ''
                          }
                        ]
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Field</span>
                  </button>
                </div>

                {(contactData.extraFields || []).length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 bg-slate-50 border border-slate-200">
                    No extra contact fields added. Click &quot;Add Field&quot; to add coordinators, websites, or desk numbers inside the details box.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {(contactData.extraFields || []).map((field, idx) => (
                      <div key={field.id || idx} className="bg-white p-3 border border-slate-300 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-brand-navy">Field #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...(contactData.extraFields || [])];
                              updated.splice(idx, 1);
                              updateContact({ extraFields: updated });
                            }}
                            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                            title="Delete Field"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                          <div className="sm:col-span-4">
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Field Label</label>
                            <input
                              type="text"
                              placeholder="e.g. Conference Coordinator"
                              value={field.label || ''}
                              onChange={(e) => {
                                const updated = [...(contactData.extraFields || [])];
                                updated[idx] = { ...updated[idx], label: e.target.value };
                                updateContact({ extraFields: updated });
                              }}
                              className="w-full px-2.5 py-1.5 border border-slate-300 font-bold"
                            />
                          </div>
                          <div className="sm:col-span-5">
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Value</label>
                            <input
                              type="text"
                              placeholder="e.g. Dr. Jane Doe (+91...)"
                              value={field.value || ''}
                              onChange={(e) => {
                                const updated = [...(contactData.extraFields || [])];
                                updated[idx] = { ...updated[idx], value: e.target.value };
                                updateContact({ extraFields: updated });
                              }}
                              className="w-full px-2.5 py-1.5 border border-slate-300"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Icon</label>
                            <select
                              value={field.icon || 'user'}
                              onChange={(e) => {
                                const updated = [...(contactData.extraFields || [])];
                                updated[idx] = { ...updated[idx], icon: e.target.value };
                                updateContact({ extraFields: updated });
                              }}
                              className="w-full px-2.5 py-1.5 border border-slate-300 bg-white font-semibold"
                            >
                              <option value="user">Person / Coordinator</option>
                              <option value="mail">Email</option>
                              <option value="phone">Phone</option>
                              <option value="building">Department / Desk</option>
                              <option value="mappin">Location Pin</option>
                              <option value="globe">Website / Globe</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Optional Link (mailto:, tel:, or https://...)</label>
                          <input
                            type="text"
                            placeholder="Leave empty for plain text"
                            value={field.href || ''}
                            onChange={(e) => {
                              const updated = [...(contactData.extraFields || [])];
                              updated[idx] = { ...updated[idx], href: e.target.value };
                              updateContact({ extraFields: updated });
                            }}
                            className="w-full px-2.5 py-1.5 border border-slate-300 font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Venue Location Map */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-navy">
                  Venue Location Map
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Map Card Heading
                    </label>
                    <input
                      type="text"
                      value={contactData.mapHeading ?? ''}
                      onChange={(e) => updateContact({ mapHeading: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                      Map Footer Label
                    </label>
                    <input
                      type="text"
                      value={contactData.mapFooter ?? ''}
                      onChange={(e) => updateContact({ mapFooter: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Open in Google Maps Link URL
                  </label>
                  <input
                    type="text"
                    value={contactData.mapLinkUrl ?? ''}
                    onChange={(e) => updateContact({ mapLinkUrl: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                    Google Maps Embed URL (iframe src)
                  </label>
                  <textarea
                    rows={2}
                    value={contactData.mapEmbedUrl ?? ''}
                    onChange={(e) => updateContact({ mapEmbedUrl: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 font-mono text-[11px] resize-none"
                  />
                </div>
              </div>

            </div>
          )}

          {/* 9. Gallery Photos */}
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600 font-medium">
                  Manage conference photographs and lightbox titles:
                </p>
                <button
                  onClick={addGalleryImage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white font-bold uppercase tracking-wider text-[11px] hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Photo</span>
                </button>
              </div>

              <div className="space-y-3">
                {(formData.gallery || []).map((photo, idx) => (
                  <div key={photo.id || idx} className="bg-white p-4 border border-slate-300 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-navy">Photo #{idx + 1}: {photo.title}</span>
                      <button
                        onClick={() => deleteGalleryImage(idx)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        title="Delete Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Title</label>
                        <input
                          type="text"
                          value={photo.title}
                          onChange={(e) => {
                            const updated = [...formData.gallery];
                            updated[idx].title = e.target.value;
                            setFormData({ ...formData, gallery: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Category</label>
                        <input
                          type="text"
                          value={photo.category}
                          onChange={(e) => {
                            const updated = [...formData.gallery];
                            updated[idx].category = e.target.value;
                            setFormData({ ...formData, gallery: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300"
                        />
                      </div>
                    </div>

                    <ImageUploadInput
                      label="Photo Image URL"
                      value={photo.image}
                      onChange={(newUrl) => {
                        const updated = [...formData.gallery];
                        updated[idx].image = newUrl;
                        setFormData({ ...formData, gallery: updated });
                      }}
                      placeholder="https://... or upload photo"
                    />

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Caption</label>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => {
                          const updated = [...formData.gallery];
                          updated[idx].caption = e.target.value;
                          setFormData({ ...formData, gallery: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-300 bg-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div>
            {saveStatus === 'success' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Published & saved successfully!
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-xs font-bold text-red-600">
                Save failed. Please check your Supabase connection.
              </span>
            )}
          </div>
          <div className="flex items-center justify-end gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#0A2540] hover:bg-slate-800 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isSaving ? 'Saving...' : 'Save & Publish'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
