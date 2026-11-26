import React, { useState } from 'react';
import { Check, Copy, AlertCircle, CheckCircle2 } from 'lucide-react';
import { initialContent } from '../../data/initialContent.js';

export default function RegistrationTab({ content }) {
  const { registration = {}, hero = {} } = content;
  const regDefaults = initialContent.registration || {};
  const reg = { ...regDefaults, ...(registration || {}) };

  const [currency, setCurrency] = useState('inr');
  const [copiedField, setCopiedField] = useState(null);

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const bulletNotes = Array.isArray(reg.notes) ? reg.notes : regDefaults.notes || [];
  const feeTiers = Array.isArray(reg.fees) ? reg.fees : regDefaults.fees || [];
  const registerUrl = reg.registrationLink || hero.registrationLink || '';

  // Distinct color palettes per card tier: no border, no curved boxes
  const tierColors = [
    { bg: 'bg-[#0A2540]', text: 'text-white', badge: 'bg-emerald-500 text-white', accent: 'text-emerald-300' },
    { bg: 'bg-[#065F46]', text: 'text-white', badge: 'bg-amber-400 text-slate-900', accent: 'text-amber-300' },
    { bg: 'bg-[#1E40AF]', text: 'text-white', badge: 'bg-cyan-400 text-slate-900', accent: 'text-cyan-300' },
    { bg: 'bg-[#1E293B]', text: 'text-white', badge: 'bg-purple-400 text-slate-900', accent: 'text-purple-300' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 bg-white">

      {/* 1. Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            {reg.heading || 'Registration'}
          </h1>
          {reg.subtitle && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {reg.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* 2. Currency Toggle & Section Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
          {reg.sectionTitle || 'Regular Registration (Inclusive of GST)'}
        </h2>
        <div className="inline-flex border border-slate-300 bg-slate-100 p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setCurrency('inr')}
            className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${currency === 'inr'
                ? 'bg-brand-navy text-white'
                : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            {reg.inrLabel || 'Indian Authors (₹ INR)'}
          </button>
          <button
            type="button"
            onClick={() => setCurrency('usd')}
            className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${currency === 'usd'
                ? 'bg-brand-navy text-white'
                : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            {reg.usdLabel || 'Foreign Authors ($ USD)'}
          </button>
        </div>
      </div>

      {/* 3. Registration Fee Cards (Sharp non-curved colored tier cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {feeTiers.map((tier, idx) => {
          const colorTheme = tierColors[idx % tierColors.length];
          const perks = Array.isArray(tier.perks) ? tier.perks : [];
          return (
            <div
              key={tier.id || idx}
              className={`${colorTheme.bg} ${colorTheme.text} border-0 rounded-none p-6 sm:p-7 flex flex-col justify-between shadow-md space-y-6`}
            >
              <div className="space-y-4">
                <span className={`inline-block px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-none ${colorTheme.badge}`}>
                  Category {String(idx + 1).padStart(2, '0')}
                </span>

                <h3 className="text-lg font-bold leading-snug min-h-[52px]">
                  {tier.category}
                </h3>

                <div className="pt-3 border-t border-white/20">
                  <div className="text-3xl sm:text-4xl font-black font-heading tracking-tight">
                    {currency === 'inr'
                      ? `₹ ${Number(tier.inr || 0).toLocaleString()}`
                      : `$ ${Number(tier.usd || 0).toLocaleString()}`}
                  </div>
                  <span className={`text-[11px] block mt-1 uppercase font-semibold ${colorTheme.accent}`}>
                    {currency === 'inr'
                      ? (reg.inrSubtitle || 'Inclusive of GST • India Delegate')
                      : (reg.usdSubtitle || 'Inclusive of GST • Foreign Delegate')}
                  </span>
                </div>

                {perks.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-white/10 text-xs text-slate-200">
                    {perks.map((perk, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {registerUrl && (
                <div className="pt-4">
                  <a
                    href={registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-3 text-xs font-bold uppercase tracking-wider text-slate-900 bg-white hover:bg-slate-100 transition-all shadow-sm rounded-none"
                  >
                    {reg.ctaLabel || 'Register Now'}
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 4. Registration Guidelines & Notes (IJAITR Reference Order: Directly Below Cards) */}
      {bulletNotes.length > 0 && (
        <div className="bg-amber-50/80 border-l-4 border-[#FF6600] p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-brand-navy">
            <AlertCircle className="w-5 h-5 text-[#FF6600] shrink-0" />
            <h3 className="text-base font-bold font-heading uppercase tracking-wide">
              {reg.notesHeading || 'Registration Guidelines & Notes'}
            </h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-800 leading-relaxed">
            {bulletNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#FF6600] font-black text-base leading-none">•</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 5. Optional Bank Account & UPI Section (Off by default to match IJAITR; toggleable in Edit Page) */}
      {reg.showBankDetails && (
        <div className="border border-slate-300 bg-slate-50 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-green block">
              Payment Methods
            </span>
            <h3 className="text-xl font-bold font-heading text-brand-navy">
              Bank Account Transfer & Domestic UPI Details
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

            {/* Bank Wire Details */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Direct NEFT / RTGS / IMPS Transfer
              </h4>

              <div className="bg-white border border-slate-200 divide-y divide-slate-200 text-xs">
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Beneficiary Name</span>
                  <span className="font-bold text-brand-navy">{reg.bank?.accountName}</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Bank Name & Branch</span>
                  <span className="font-bold text-brand-navy">{reg.bank?.bankName}, {reg.bank?.branch}</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Account Number</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-brand-blue">{reg.bank?.accountNumber}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(reg.bank?.accountNumber || '', 'acc')}
                      className="p-1 text-slate-400 hover:text-brand-navy cursor-pointer"
                      title="Copy Account Number"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-500 font-medium">IFSC Code</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-brand-navy">{reg.bank?.ifsc}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(reg.bank?.ifsc || '', 'ifsc')}
                      className="p-1 text-slate-400 hover:text-brand-navy cursor-pointer"
                      title="Copy IFSC Code"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {copiedField && (
                <p className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Copied to clipboard!</span>
                </p>
              )}
            </div>

            {/* UPI ID & Domestic Payment */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Domestic UPI & QR Payment
              </h4>
              <div className="bg-white border border-slate-200 p-4 space-y-3 text-xs">
                <p className="text-slate-600">
                  Authors within India may make registration payments via Google Pay, PhonePe, Paytm, or BHIM using the official institute UPI ID:
                </p>
                <div className="flex items-center justify-between p-3 bg-slate-100 font-mono font-bold text-brand-navy border border-slate-300">
                  <span>{reg.bank?.upiId}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(reg.bank?.upiId || '', 'upi')}
                    className="text-brand-blue hover:text-brand-navy font-sans text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy UPI ID</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 italic">
                  * Note: Please retain the 12-digit UPI Transaction ID (UTR) or NEFT reference receipt for verification.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
