import React from 'react';

export default function CommitteesTab({ content }) {
  const { committees = {} } = content;

  const sections = [
    {
      id: 'chiefPatron',
      title: 'Chief Patron',
      items: committees.chiefPatron || []
    },
    {
      id: 'patrons',
      title: 'Patrons',
      items: committees.patrons || []
    },
    {
      id: 'chairs',
      title: 'General Conference Chairs & Co-Chairs',
      items: committees.chairs || []
    },
    {
      id: 'steering',
      title: 'Steering Committee',
      items: committees.steering || []
    },
    {
      id: 'advisoryInternational',
      title: 'International Advisory Board',
      items: committees.advisoryInternational || []
    },
    {
      id: 'advisoryNational',
      title: 'National Advisory Board',
      items: committees.advisoryNational || []
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 bg-white">

      {/* Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            Committees & Advisory Board
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Distinguished academicians, international professors, and institutional leaders steering the peer review, program structure, and publication excellence of RAMSITA 2028.
          </p>
        </div>
      </div>

      {/* Two-Column Split Layout: Left Title Box | Right Stacked Member Boxes */}
      <div className="space-y-8">
        {sections.map((section) => {
          if (!section.items || section.items.length === 0) return null;

          return (
            <div
              key={section.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start scroll-fade"
            >
              {/* Left: Title Box */}
              <div className="md:col-span-4 bg-[#0A2540] text-white px-5 py-4 border-l-4 border-brand-green shadow-xs">
                <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider leading-snug">
                  {section.title}
                </h2>
              </div>

              {/* Right: Stacked Member Boxes */}
              <div className="md:col-span-8 space-y-2.5">
                {section.items.map((member, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-300 bg-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 hover:border-brand-navy transition-colors shadow-xs"
                  >
                    <div className="space-y-0.5">
                      <h3 className="text-sm sm:text-base font-bold text-brand-navy">
                        {member.name}
                      </h3>
                      {member.role && (
                        <span className="text-xs font-semibold text-brand-green block">
                          {member.role}
                        </span>
                      )}
                    </div>
                    {member.affiliation && (
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-slate-600 font-medium block">
                          {member.affiliation}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
