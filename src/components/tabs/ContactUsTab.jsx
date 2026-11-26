import React from 'react';
import { Mail, Phone, MapPin, Building, ExternalLink, Globe, User } from 'lucide-react';
import { initialContent } from '../../data/initialContent.js';

const EXTRA_ICON_MAP = {
  mail: { Icon: Mail, colorClass: 'text-emerald-400' },
  phone: { Icon: Phone, colorClass: 'text-amber-300' },
  building: { Icon: Building, colorClass: 'text-cyan-300' },
  mappin: { Icon: MapPin, colorClass: 'text-red-400' },
  globe: { Icon: Globe, colorClass: 'text-sky-300' },
  user: { Icon: User, colorClass: 'text-emerald-300' }
};

export default function ContactUsTab({ content }) {
  const { contact = {}, meta = {} } = content;
  const contactDefaults = initialContent.contact || {};
  const c = { ...contactDefaults, ...(contact || {}) };

  const email = c.email || meta.email || 'ramsita@acropolis.in';
  const phone = c.phone || meta.phone || '0731-4730111, +91-9425720000';
  const address = c.address || meta.location || contactDefaults.address;
  const extraFields = Array.isArray(c.extraFields) ? c.extraFields : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 bg-white">

      {/* Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            {c.heading || 'Contact Secretariat & Location'}
          </h1>
        </div>
      </div>

      {/* Side-by-Side Grid: Left Details, Right Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Column: Get in touch Box */}
        <div className="lg:col-span-6 space-y-6">
          <div className="border border-slate-300 bg-slate-50 p-6 sm:p-8 space-y-5">
            <h3 className="text-base font-bold font-heading text-brand-navy border-b border-slate-200 pb-2">
              {c.detailsHeading || 'Get in touch'}
            </h3>

            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-brand-navy text-white shrink-0">
                  <Mail className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Official Conference Email</span>
                  <a href={`mailto:${email}`} className="text-brand-blue font-bold text-sm hover:underline">
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-brand-navy text-white shrink-0">
                  <Phone className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Helpline Numbers</span>
                  <span className="font-bold text-slate-800 text-sm">{phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-brand-navy text-white shrink-0">
                  <Building className="w-4 h-4 text-cyan-300" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Organizing Host Departments</span>
                  <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                    {c.departments || 'Department of CSIT & Department of CSE (CY)'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-brand-navy text-white shrink-0">
                  <MapPin className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Campus Address</span>
                  <span className="text-slate-700 leading-relaxed block text-xs sm:text-sm">{address}</span>
                </div>
              </div>

              {extraFields.map((field, idx) => {
                const iconEntry = EXTRA_ICON_MAP[field.icon] || EXTRA_ICON_MAP.user;
                const IconComponent = iconEntry.Icon;
                return (
                  <div key={field.id || idx} className="flex items-start gap-3">
                    <div className="p-2 bg-brand-navy text-white shrink-0">
                      <IconComponent className={`w-4 h-4 ${iconEntry.colorClass}`} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">{field.label}</span>
                      {field.href ? (
                        <a
                          href={field.href}
                          target={field.href.startsWith('http') ? '_blank' : undefined}
                          rel={field.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="text-brand-blue font-bold text-sm hover:underline"
                        >
                          {field.value}
                        </a>
                      ) : (
                        <span className="font-semibold text-slate-800 text-xs sm:text-sm block">
                          {field.value}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Big Square Google Map */}
        <div className="lg:col-span-6 space-y-3">
          <div className="border border-slate-300 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                {c.mapHeading || 'Venue Location Map'}
              </span>
              {c.mapLinkUrl && (
                <a
                  href={c.mapLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-brand-blue hover:text-brand-navy uppercase tracking-wider inline-flex items-center gap-1"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="w-full aspect-square border border-slate-300 bg-slate-100 overflow-hidden relative">
              <iframe
                title="Acropolis Institute Indore Campus Location"
                src={c.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>

            {c.mapFooter && (
              <div className="p-2 text-center text-[11px] text-slate-500">
                {c.mapFooter}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
