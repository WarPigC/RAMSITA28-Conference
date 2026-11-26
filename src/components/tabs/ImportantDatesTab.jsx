import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Check,
  Sprout,
  Trees,
  Sun,
  Wind,
  MapPin
} from 'lucide-react';
import { initialContent } from '../../data/initialContent.js';

/**
 * Parse natural conference date strings (including ranges like "February 11–12, 2028"
 * or "18 December 2025") into start/end Date objects. Returns null if unparseable (e.g. "TBA").
 */
function parseConferenceDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const normalized = dateStr.replace(/[–—]/g, '-').trim();

  // Range like "February 11-12, 2028" or "Feb 11 - 12 2028"
  const monthDayRangeMatch = normalized.match(
    /^([A-Za-z]+)\s+(\d{1,2})\s*-\s*(\d{1,2}),?\s+(\d{4})$/
  );
  if (monthDayRangeMatch) {
    const [, month, d1, d2, year] = monthDayRangeMatch;
    const start = new Date(`${month} ${d1}, ${year} 00:00:00`);
    const end = new Date(`${month} ${d2}, ${year} 23:59:59`);
    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      return { start, end };
    }
  }

  // Range like "11-12 February 2028"
  const dayRangeMonthMatch = normalized.match(
    /^(\d{1,2})\s*-\s*(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/
  );
  if (dayRangeMonthMatch) {
    const [, d1, d2, month, year] = dayRangeMonthMatch;
    const start = new Date(`${month} ${d1}, ${year} 00:00:00`);
    const end = new Date(`${month} ${d2}, ${year} 23:59:59`);
    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      return { start, end };
    }
  }

  // Single date fallback
  const single = new Date(normalized);
  if (!isNaN(single.getTime())) {
    const start = new Date(single);
    start.setHours(0, 0, 0, 0);
    const end = new Date(single);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  return null;
}

/* ---------- Custom Sustainability SVG Vignettes ---------- */
function SolarArraySvg({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} className="pointer-events-none select-none">
      {/* Ground shadow */}
      <ellipse cx="0" cy="20" rx="22" ry="4" fill="#CBD5E1" opacity="0.6" />
      {/* Sun emblem */}
      <circle cx="-18" cy="-16" r="5" fill="#FBBF24" opacity="0.9" />
      <path d="M-18 -24v2 M-18 -10v2 M-26 -16h2 M-12 -16h2" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
      {/* Support pole */}
      <rect x="-2" y="6" width="4" height="14" fill="#64748B" />
      {/* Tilted Solar Panel */}
      <polygon points="-20,4 16,4 22,-10 -14,-10" fill="#0C5B94" stroke="#0A2540" strokeWidth="1.5" />
      <line x1="-8" y1="4" x2="-2" y2="-10" stroke="#38BDF8" strokeWidth="1" opacity="0.7" />
      <line x1="4" y1="4" x2="10" y2="-10" stroke="#38BDF8" strokeWidth="1" opacity="0.7" />
      <line x1="-17" y1="-3" x2="19" y2="-3" stroke="#38BDF8" strokeWidth="1" opacity="0.7" />
    </g>
  );
}

function WindTurbineSvg({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} className="pointer-events-none select-none">
      {/* Shadow */}
      <ellipse cx="0" cy="24" rx="12" ry="3" fill="#CBD5E1" opacity="0.6" />
      {/* Tapered Tower */}
      <polygon points="-2.5,24 2.5,24 1,-10 -1,-10" fill="#475569" />
      {/* Rotating Blades */}
      <g transform="translate(0, -10)">
        <g className="animate-spin-slow">
          <path d="M0,0 L-2.5,-20 L0,-23 L2.5,-20 Z" fill="#0C5B94" />
          <path d="M0,0 L-2.5,-20 L0,-23 L2.5,-20 Z" fill="#77B232" transform="rotate(120)" />
          <path d="M0,0 L-2.5,-20 L0,-23 L2.5,-20 Z" fill="#0C5B94" transform="rotate(240)" />
        </g>
        <circle cx="0" cy="0" r="3" fill="#0A2540" />
      </g>
    </g>
  );
}

function EcoTreesSvg({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} className="pointer-events-none select-none">
      <ellipse cx="0" cy="18" rx="22" ry="4" fill="#CBD5E1" opacity="0.55" />
      {/* Larger Tree Left */}
      <rect x="-11" y="4" width="3" height="14" fill="#78350F" />
      <polygon points="-19,6 -9.5,-16 0,6" fill="#77B232" />
      <polygon points="-16,-2 -9.5,-18 -3,-2" fill="#84CC16" />
      {/* Medium Tree Right */}
      <rect x="8" y="8" width="2.5" height="10" fill="#78350F" />
      <circle cx="9.25" cy="2" r="9" fill="#15803D" />
      <circle cx="6.5" cy="-1" r="4" fill="#22C55E" opacity="0.7" />
    </g>
  );
}

export default function ImportantDatesTab({ content }) {
  const { important_dates = [], dates_meta = {} } = content;
  const [selectedId, setSelectedId] = useState(null);
  const rowRefs = useRef({});
  const highlightTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  // Normalize, chronologically sort, and calculate dynamic road progression from dates
  const timeline = useMemo(() => {
    const now = new Date();
    const mapped = (important_dates || []).map((item, origIdx) => {
      const parsed = parseConferenceDate(item.date);
      return {
        ...item,
        id: item.id || `date-${origIdx}`,
        origIdx,
        parsed
      };
    });

    // Sort chronologically when parsed dates exist; preserve relative order for unparseable dates
    mapped.sort((a, b) => {
      if (a.parsed && b.parsed) {
        return a.parsed.start.getTime() - b.parsed.start.getTime();
      }
      if (a.parsed && !b.parsed) return -1;
      if (!a.parsed && b.parsed) return 1;
      return a.origIdx - b.origIdx;
    });

    // Determine effective state per node
    const withStates = mapped.map((item) => {
      let state = 'upcoming';
      if (item.status === 'Closed') {
        state = 'closed';
      } else if (item.status === 'Active') {
        state = 'active';
      } else if (item.parsed && item.parsed.end < now) {
        // Past dates automatically complete on the road
        state = 'closed';
      }
      return { ...item, state };
    });

    // If no milestone is explicitly Active, promote the immediate next milestone after passed dates
    const hasExplicitActive = withStates.some((m) => m.state === 'active');
    const firstOpenIdx = withStates.findIndex((m) => m.state !== 'closed');
    if (!hasExplicitActive && firstOpenIdx !== -1) {
      withStates[firstOpenIdx].state = 'active';
      withStates[firstOpenIdx].isNextUp = true;
    }

    // Road progress index = furthest closed or active index
    let progressIdx = -1;
    withStates.forEach((m, i) => {
      if (m.state === 'closed' || m.state === 'active') {
        progressIdx = i;
      }
    });

    // Display label for Status pill
    const finalized = withStates.map((m) => {
      let displayStatus = m.status;
      if (m.status === 'Auto') {
        displayStatus =
          m.state === 'closed' ? 'Closed' : m.state === 'active' ? 'Active' : 'Upcoming';
      } else if (m.state === 'closed') {
        displayStatus = 'Closed';
      } else if (m.isNextUp) {
        displayStatus = 'Next Up';
      }
      return { ...m, displayStatus };
    });

    return { nodes: finalized, progressIdx };
  }, [important_dates]);

  const { nodes, progressIdx } = timeline;

  // Serpentine Desktop Grid Geometry (3 nodes per row, boustrophedon snake)
  const geometry = useMemo(() => {
    const N = nodes.length;
    const W = 1000;
    const TOP_PAD = 165;
    const ROW_H = 245;
    const BOT_PAD = 95;
    const COLS = 3;
    const numRows = Math.max(1, Math.ceil(N / COLS));
    const H = TOP_PAD + (numRows - 1) * ROW_H + BOT_PAD;
    const colXsEven = [180, 500, 820];
    const colXsOdd = [820, 500, 180];
    const R = ROW_H / 2;

    const coords = nodes.map((node, idx) => {
      const row = Math.floor(idx / COLS);
      const col = idx % COLS;
      const isEvenRow = row % 2 === 0;
      const x = isEvenRow ? colXsEven[col] : colXsOdd[col];
      const y = TOP_PAD + row * ROW_H;
      return {
        ...node,
        idx,
        row,
        col,
        isEvenRow,
        x,
        y,
        leftPct: (x / W) * 100,
        topPct: (y / H) * 100
      };
    });

    // Build linked-list edge segments between consecutive nodes
    const edges = [];
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      let d = '';
      let chevron = null;

      if (curr.row === next.row) {
        d = `M ${curr.x} ${curr.y} L ${next.x} ${next.y}`;
        const midX = (curr.x + next.x) / 2;
        chevron = {
          x: midX,
          y: curr.y,
          angle: curr.isEvenRow ? 0 : 180
        };
      } else {
        // U-turn connecting end of row -> start of next row
        const sweep = curr.isEvenRow ? 1 : 0;
        d = `M ${curr.x} ${curr.y} A ${R} ${R} 0 0 ${sweep} ${next.x} ${next.y}`;
        const peakX = curr.isEvenRow ? curr.x + R : curr.x - R;
        chevron = {
          x: peakX,
          y: curr.y + R,
          angle: 90
        };
      }

      const isReached = i < progressIdx;
      const isLeadingToActive = i === progressIdx - 1 && coords[i + 1]?.state === 'active';

      edges.push({
        id: `edge-${i}`,
        d,
        chevron,
        isReached,
        isLeadingToActive
      });
    }

    // Start trailhead & Finish spur
    const startSpur = coords.length > 0 ? `M 72 ${TOP_PAD} L ${coords[0].x} ${coords[0].y}` : '';
    const last = coords[coords.length - 1];
    const finishDir = last ? (last.isEvenRow ? 1 : -1) : 1;
    const finishX = last ? last.x + finishDir * 82 : 250;
    const finishSpur = last ? `M ${last.x} ${last.y} L ${finishX} ${last.y}` : '';

    // Compute collision-free sustainability scenery slots per row
    const scenery = [];
    for (let r = 0; r < numRows; r++) {
      const yRow = TOP_PAD + r * ROW_H;
      const meadowY = yRow + 56;
      if (r % 2 === 0) {
        scenery.push({ kind: 'trees', x: 340, y: meadowY, scale: 1 });
        scenery.push({ kind: 'solar', x: 660, y: meadowY, scale: 1 });
        scenery.push({ kind: 'turbine', x: 58, y: yRow + 58, scale: 0.95 });
      } else {
        scenery.push({ kind: 'turbine', x: 340, y: meadowY + 6, scale: 1 });
        scenery.push({ kind: 'trees', x: 660, y: meadowY, scale: 1 });
        scenery.push({ kind: 'solar', x: 942, y: yRow + 56, scale: 0.9 });
      }
    }

    // If final row leaves empty horizontal space, place an Eco Campus Park showcase
    if (last && N % COLS !== 0) {
      const emptyX = last.isEvenRow ? 740 : 260;
      const emptyY = last.y - 25;
      scenery.push({ kind: 'turbine', x: emptyX - 65, y: emptyY, scale: 1.15 });
      scenery.push({ kind: 'solar', x: emptyX + 5, y: emptyY + 12, scale: 1.1 });
      scenery.push({ kind: 'trees', x: emptyX + 75, y: emptyY + 10, scale: 1.15 });
    }

    return {
      W,
      H,
      coords,
      edges,
      startSpur,
      finishSpur,
      finishX,
      lastY: last?.y || TOP_PAD,
      scenery
    };
  }, [nodes, progressIdx]);

  const handleSelectNode = (id, scrollToRow = true) => {
    setSelectedId(id);
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = setTimeout(() => {
      setSelectedId(null);
      highlightTimerRef.current = null;
    }, 5000);

    if (scrollToRow) {
      const rowEl = rowRefs.current[id];
      if (rowEl && typeof rowEl.scrollIntoView === 'function') {
        rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 bg-white">

      {/* 1. Header Banner */}
      <div className="bg-[#0A2540] text-white p-8 sm:p-10 border-b-4 border-brand-green shadow-xs">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight">
            {dates_meta?.heading || initialContent.dates_meta.heading}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {dates_meta?.subtitle || initialContent.dates_meta.subtitle}
          </p>
        </div>
      </div>

      {/* 2. Sustainability Serpentine Roadmap (Directly Above Table) */}
      <div className="border border-slate-300 bg-gradient-to-br from-[#F4F9EC] via-[#F8FAFC] to-[#EFF6FF] shadow-xs overflow-hidden">

        {/* Roadmap Top Bar */}
        <div className="px-5 py-3.5 bg-white border-b border-slate-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sprout className="w-5 h-5 text-[#77B232]" />
            <h2 className="text-sm sm:text-base font-extrabold font-heading text-brand-navy uppercase tracking-wide">
              Conference Journey Roadmap
            </h2>
          </div>

          <span className="text-xs text-slate-500 font-medium">
            Click any milestone node to inspect details below
          </span>
        </div>

        {/* Desktop Serpentine Linked-List Eco-Highway (lg+) */}
        <div className="hidden lg:block p-4 relative bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">
          <div
            className="relative w-full"
            style={{ aspectRatio: `${geometry.W} / ${geometry.H}` }}
          >
            {/* SVG Highway + Linked-List Edges + Eco Scenery */}
            <svg
              viewBox={`0 0 ${geometry.W} ${geometry.H}`}
              className="absolute inset-0 w-full h-full overflow-visible"
              aria-hidden="true"
            >
              {/* Scenery Vignettes around the map */}
              {geometry.scenery.map((prop, sIdx) => {
                if (prop.kind === 'solar') {
                  return <SolarArraySvg key={sIdx} x={prop.x} y={prop.y} scale={prop.scale} />;
                }
                if (prop.kind === 'turbine') {
                  return <WindTurbineSvg key={sIdx} x={prop.x} y={prop.y} scale={prop.scale} />;
                }
                return <EcoTreesSvg key={sIdx} x={prop.x} y={prop.y} scale={prop.scale} />;
              })}

              {/* Subtle Top Corners Eco Icons */}
              <EcoTreesSvg x={54} y={54} scale={0.85} />
              <SolarArraySvg x={946} y={54} scale={0.85} />

              {/* Start Spur */}
              {geometry.startSpur && (
                <g>
                  <path
                    d={geometry.startSpur}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="30"
                    strokeLinecap="round"
                  />
                  <path
                    d={geometry.startSpur}
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <path
                    d={geometry.startSpur}
                    fill="none"
                    stroke={progressIdx >= 0 ? '#77B232' : '#94A3B8'}
                    strokeWidth="3"
                    strokeDasharray="8 8"
                    className={progressIdx === 0 ? 'animate-road-flow' : ''}
                  />
                  {/* Start Trailhead Post */}
                  <g transform={`translate(72, ${geometry.coords[0]?.y || 165})`}>
                    <rect x="-26" y="-12" width="44" height="24" fill="#77B232" stroke="#0A2540" strokeWidth="1.5" />
                    <text x="-4" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
                      START
                    </text>
                  </g>
                </g>
              )}

              {/* Finish Spur */}
              {geometry.finishSpur && (
                <g>
                  <path
                    d={geometry.finishSpur}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="30"
                    strokeLinecap="round"
                  />
                  <path
                    d={geometry.finishSpur}
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <path
                    d={geometry.finishSpur}
                    fill="none"
                    stroke={progressIdx === nodes.length - 1 ? '#77B232' : '#94A3B8'}
                    strokeWidth="2.5"
                    strokeDasharray="8 8"
                  />
                  <g transform={`translate(${geometry.finishX}, ${geometry.lastY})`}>
                    <rect x="-24" y="-12" width="48" height="24" fill="#0A2540" stroke="#77B232" strokeWidth="2" />
                    <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800">
                      EVENT
                    </text>
                  </g>
                </g>
              )}

              {/* Linked-List Highway Edges */}
              {geometry.edges.map((edge) => (
                <g key={edge.id}>
                  {/* Outer Verge / Shoulder */}
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={edge.isReached ? '#BBF7D0' : '#CBD5E1'}
                    strokeWidth="32"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Roadbed Asphalt */}
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={edge.isReached ? '#0A2540' : '#1E293B'}
                    strokeWidth="22"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Green Eco Shoulder Accent for Reached Road */}
                  {edge.isReached && (
                    <path
                      d={edge.d}
                      fill="none"
                      stroke="#77B232"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.35"
                    />
                  )}
                  {/* Centerline Dashes */}
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={edge.isReached ? '#A3E635' : '#94A3B8'}
                    strokeWidth="2.5"
                    strokeDasharray="9 9"
                    className={edge.isLeadingToActive ? 'animate-road-flow' : ''}
                  />

                  {/* Linked-List Directional Pointer Chevron */}
                  {edge.chevron && (
                    <g transform={`translate(${edge.chevron.x}, ${edge.chevron.y}) rotate(${edge.chevron.angle})`}>
                      <circle r="9" fill={edge.isReached ? '#77B232' : '#334155'} stroke="#FFFFFF" strokeWidth="1.5" />
                      <path
                        d="M-2.5,-4 L3,0 L-2.5,4"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
                </g>
              ))}
            </svg>

            {/* Linked-List Milestone Nodes + Signpost Cards */}
            {geometry.coords.map((node) => {
              const isSelected = selectedId === node.id;
              const isClosed = node.state === 'closed';
              const isActive = node.state === 'active';

              return (
                <React.Fragment key={node.id}>
                  {/* Interactive Junction Node Pin Right on the Road */}
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id, true)}
                    style={{ left: `${node.leftPct}%`, top: `${node.topPct}%` }}
                    aria-label={`Milestone ${node.idx + 1}: ${node.event}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center font-black text-xs border-2 transition-all cursor-pointer shadow-md ${
                      isClosed
                        ? 'bg-[#77B232] border-white text-white hover:scale-110'
                        : isActive
                        ? 'bg-[#FF6600] border-white text-white scale-110 ring-4 ring-orange-400/50'
                        : 'bg-[#0C5B94] border-white text-white hover:bg-[#0A2540] hover:scale-110'
                    } ${isSelected ? 'ring-4 ring-brand-navy scale-115' : ''}`}
                  >
                    {isClosed ? <Check className="w-4 h-4 stroke-[3]" /> : String(node.idx + 1).padStart(2, '0')}
                  </button>

                  {/* Vertical Signpost Pole connecting Card -> Node Pin */}
                  <div
                    style={{
                      left: `${node.leftPct}%`,
                      top: `${node.topPct}%`,
                      transform: 'translate(-50%, -24px)'
                    }}
                    className={`pointer-events-none absolute z-10 w-0.5 h-6 ${
                      isClosed ? 'bg-[#77B232]' : isActive ? 'bg-[#FF6600]' : 'bg-slate-400'
                    }`}
                  />

                  {/* Event Card Directly Above Junction Pin */}
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id, true)}
                    style={{
                      left: `${node.leftPct}%`,
                      top: `${node.topPct}%`,
                      transform: 'translate(-50%, calc(-100% - 24px))'
                    }}
                    className={`absolute z-20 w-[230px] xl:w-[255px] text-left bg-white border p-3 transition-all cursor-pointer shadow-sm hover:shadow-md ${
                      isSelected
                        ? 'border-brand-navy ring-2 ring-[#77B232]'
                        : isActive
                        ? 'border-[#FF6600] border-t-4 border-t-[#FF6600]'
                        : isClosed
                        ? 'border-[#77B232] border-t-4 border-t-[#77B232]'
                        : 'border-slate-300 border-t-4 border-t-[#0C5B94] hover:border-brand-navy'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span className={`text-[11px] font-extrabold tracking-tight ${
                        isClosed ? 'text-emerald-700' : isActive ? 'text-[#FF6600]' : 'text-[#0C5B94]'
                      }`}>
                        {node.date}
                      </span>
                      <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                        isClosed
                          ? 'bg-emerald-100 text-emerald-800'
                          : isActive
                          ? 'bg-orange-100 text-[#FF6600]'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {node.displayStatus}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-brand-navy leading-snug line-clamp-2">
                      {node.event}
                    </h3>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Mobile & Tablet Vertical Winding Eco-Road (< lg) */}
        <div className="lg:hidden p-5 space-y-0 relative bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
          <div className="flex items-center justify-between pb-4 text-emerald-700/80">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5 text-[#77B232]" />
              Timeline Route
            </span>
            <span className="inline-flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-500" />
              <Wind className="w-4 h-4 text-[#0C5B94]" />
              <Trees className="w-4 h-4 text-[#77B232]" />
            </span>
          </div>

          <div className="relative pl-10 space-y-5">
            {/* Continuous Vertical Asphalt Track */}
            <div className="absolute left-4 top-3 bottom-3 w-3 bg-[#1E293B] border-x-2 border-slate-300 flex justify-center">
              <div className="w-0.5 h-full border-l-2 border-dashed border-slate-400"></div>
            </div>

            {nodes.map((node, idx) => {
              const isSelected = selectedId === node.id;
              const isClosed = node.state === 'closed';
              const isActive = node.state === 'active';

              return (
                <div key={node.id} className="relative flex items-center gap-3">
                  {/* Highway Node Pin on Left Road */}
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id, true)}
                    className={`absolute -left-10 w-9 h-9 flex items-center justify-center text-xs font-black border-2 z-10 cursor-pointer shadow-sm ${
                      isClosed
                        ? 'bg-[#77B232] border-white text-white'
                        : isActive
                        ? 'bg-[#FF6600] border-white text-white ring-4 ring-orange-400/40'
                        : 'bg-[#0C5B94] border-white text-white'
                    } ${isSelected ? 'ring-4 ring-brand-navy scale-110' : ''}`}
                  >
                    {isClosed ? <Check className="w-4 h-4 stroke-[3]" /> : String(idx + 1).padStart(2, '0')}
                  </button>

                  {/* Connector Arm */}
                  <div className={`w-3 h-0.5 shrink-0 ${
                    isClosed ? 'bg-[#77B232]' : isActive ? 'bg-[#FF6600]' : 'bg-slate-400'
                  }`} />

                  {/* Node Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id, true)}
                    className={`flex-1 text-left bg-white border p-3.5 cursor-pointer shadow-xs transition-all ${
                      isSelected
                        ? 'border-brand-navy ring-2 ring-[#77B232]'
                        : isActive
                        ? 'border-[#FF6600] border-l-4 border-l-[#FF6600]'
                        : isClosed
                        ? 'border-[#77B232] border-l-4 border-l-[#77B232]'
                        : 'border-slate-300 border-l-4 border-l-[#0C5B94]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`text-xs font-extrabold ${
                        isClosed ? 'text-emerald-700' : isActive ? 'text-[#FF6600]' : 'text-[#0C5B94]'
                      }`}>
                        {node.date}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isClosed
                          ? 'bg-emerald-100 text-emerald-800'
                          : isActive
                          ? 'bg-orange-100 text-[#FF6600]'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {node.displayStatus}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-brand-navy">
                      {node.event}
                    </h3>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 3. Structured Milestone Ledger Table */}
      <div className="border border-slate-300 bg-white shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0A2540] text-white text-xs font-bold uppercase tracking-wider">
              <th className="py-4 px-5 border-b border-slate-700 w-12 text-center">#</th>
              <th className="py-4 px-6 border-b border-slate-700">Milestone Event</th>
              <th className="py-4 px-6 border-b border-slate-700">Scheduled Date</th>
              <th className="py-4 px-6 border-b border-slate-700 text-center">Status</th>
              <th className="py-4 px-6 border-b border-slate-700">Details / Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
            {nodes.map((item, idx) => {
              const isHighlight = item.highlight;
              return (
                <tr
                  key={item.id}
                  ref={(el) => { rowRefs.current[item.id] = el; }}
                  onClick={() => handleSelectNode(item.id, false)}
                  className={`transition-colors cursor-pointer ${
                    isHighlight
                      ? 'bg-amber-50/60 font-semibold hover:bg-amber-50'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-4 px-5 text-center font-extrabold text-slate-400">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-4 px-6 font-bold text-brand-navy">
                    <div className="flex items-center gap-2">
                      {isHighlight && <Clock className="w-4 h-4 text-[#FF6600] shrink-0" />}
                      <span>{item.event}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-bold text-brand-blue whitespace-nowrap">
                    {item.date}
                  </td>
                  <td className="py-4 px-6 text-center whitespace-nowrap">
                    <span className={`inline-block px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      item.state === 'active'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : item.state === 'closed'
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}>
                      {item.displayStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-600 text-xs">
                    {isHighlight ? (
                      <span className="text-[#FF6600] font-bold">Crucial Deadline • No Extension</span>
                    ) : (
                      <span>Via Microsoft CMT Portal (23:59 IST)</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
