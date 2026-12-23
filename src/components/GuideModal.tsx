import { useState } from 'react';
import {
  BookOpen,
  Boxes,
  CheckCircle2,
  Compass,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Clean isometric vector illustration showing 4 modular 2.5D LEGO walls (A/B/C/D)
 * snapped onto a simple studded floor plate with adjacent walls butting directly flush
 * at 90° (end face of Wall B/D abutting the innermost side face of Wall A/C's end stud,
 * zero gap and no extra corner columns).
 */
function StudioRoomAssemblyDiagram() {
  const { t } = useI18n();
  const s = t.guideModal.studio;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 to-white p-3">
      <svg
        viewBox="0 0 640 288"
        className="mx-auto w-full max-w-[600px] select-none"
        role="img"
        aria-label={s.diagramCaption}
      >
        <defs>
          <filter id="roomSoftShadow" x="-10%" y="-10%" width="125%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.14" />
          </filter>
          <linearGradient id="floorBaseGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>

        {/* Isometric Room on a Simple Baseplate — Direct 90° Butt-Joint Walls */}
        <g filter="url(#roomSoftShadow)" transform="translate(0, -14)">
          {/* 1. Simple Studded LEGO Floor Plate */}
          <polygon
            points="320,96 488,175 320,254 152,175"
            fill="url(#floorBaseGrad)"
            stroke="#94A3B8"
            strokeWidth="1.8"
          />
          <polygon
            points="152,175 320,254 320,264 152,185"
            fill="#94A3B8"
            stroke="#64748B"
            strokeWidth="1.2"
          />
          <polygon
            points="320,254 488,175 488,185 320,264"
            fill="#64748B"
            stroke="#475569"
            strokeWidth="1.2"
          />

          {/* Subtle studded interior floor dots */}
          {[
            [320, 146], [292, 159], [348, 159],
            [264, 172], [320, 172], [376, 172],
            [292, 185], [348, 185], [320, 198],
          ].map(([cx, cy], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="5.5"
              ry="3"
              fill="#F1F5F9"
              stroke="#94A3B8"
              strokeWidth="0.9"
            />
          ))}

          {/* 2. Back-Left Wall C (180°, full-span outer wall from left corner to top corner) */}
          <polygon
            points="170,166 320,96 320,34 170,104"
            fill="#A67C52"
            stroke="#6E4F30"
            strokeWidth="1.5"
          />
          {/* Top thickness of Wall C (full corner-to-corner span) */}
          <polygon
            points="170,104 320,34 333,40 183,110"
            fill="#C79E74"
            stroke="#6E4F30"
            strokeWidth="1.2"
          />
          {/* Masonry lines on Wall C */}
          <line x1="170" y1="125" x2="320" y2="55" stroke="#6E4F30" strokeWidth="1" strokeOpacity="0.4" />
          <line x1="170" y1="146" x2="320" y2="76" stroke="#6E4F30" strokeWidth="1" strokeOpacity="0.4" />
          {/* Window on Wall C */}
          <polygon
            points="224,126 270,105 270,71 224,92"
            fill="#E0F2FE"
            stroke="#F8FAFC"
            strokeWidth="3"
          />

          {/* 3. Back-Right Wall B (90°, tucked flush against the inner end-stud face of Wall C & Wall A!) */}
          <polygon
            points="333,102 457,160 457,98 333,40"
            fill="#C78A52"
            stroke="#7C4F24"
            strokeWidth="1.5"
          />
          {/* Top thickness of Wall B — clearly butts flush against Wall C's inner side face at (333,40)-(320,46)! */}
          <polygon
            points="333,40 457,98 444,104 320,46"
            fill="#E0A874"
            stroke="#7C4F24"
            strokeWidth="1.2"
          />
          {/* Masonry lines on Wall B */}
          <line x1="333" y1="61" x2="457" y2="119" stroke="#7C4F24" strokeWidth="1" strokeOpacity="0.38" />
          <line x1="333" y1="82" x2="457" y2="140" stroke="#7C4F24" strokeWidth="1" strokeOpacity="0.38" />
          {/* Door on Wall B */}
          <polygon
            points="376,122 414,140 414,93 376,75"
            fill="#1E293B"
            fillOpacity="0.22"
            stroke="#F8FAFC"
            strokeWidth="2.5"
          />

          {/* Cute tiny interior table */}
          <polygon points="304,168 334,154 356,164 326,178" fill="#FFCF00" stroke="#B45309" strokeWidth="1.2" />
          <polygon points="304,168 326,178 326,187 304,177" fill="#D97706" stroke="#92400E" strokeWidth="1" />
          <polygon points="326,178 356,164 356,173 326,187" fill="#B45309" stroke="#78350F" strokeWidth="1" />

          {/* 4. Front-Left Wall D (270°, tucked flush between Wall C's left end-stud and Wall A's left end-stud!) */}
          <polygon
            points="183,172 307,230 307,168 183,110"
            fill="#8D5B34"
            stroke="#582A12"
            strokeWidth="1.5"
          />
          {/* Top thickness of Wall D — clearly butts directly against Wall C at (183,110) and Wall A at (307,168)! */}
          <polygon
            points="183,110 307,168 320,162 196,104"
            fill="#B88356"
            stroke="#582A12"
            strokeWidth="1.2"
          />
          {/* Left outer end face of Wall C exposed at left corner (170,104)-(183,110) */}
          <polygon
            points="170,104 183,110 183,172 170,166"
            fill="#8C6239"
            stroke="#582A12"
            strokeWidth="1.3"
          />
          {/* Window on Wall D */}
          <polygon
            points="224,177 268,198 268,162 224,141"
            fill="#BAE6FD"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          {/* 2.5D relief detail on Wall D */}
          <polygon points="193,148 210,156 210,142 193,134" fill="#E4CD9E" stroke="#582A12" strokeWidth="1" />
          <polygon points="279,188 296,196 296,182 279,174" fill="#E4CD9E" stroke="#582A12" strokeWidth="1" />

          {/* 5. Front-Right Wall A (0°, full-span outer front facade covering the entire front edge!) */}
          {/* Wall A outer front face */}
          <polygon
            points="320,236 470,166 470,104 320,174"
            fill="#B56538"
            stroke="#6E3111"
            strokeWidth="1.5"
          />
          {/* Wall A left end-stud vertical side face — Wall D butts flush right behind this outermost stud! */}
          <polygon
            points="307,168 320,174 320,236 307,230"
            fill="#944E26"
            stroke="#6E3111"
            strokeWidth="1.4"
          />
          {/* Wall A top surface (full corner-to-corner span) */}
          <polygon
            points="307,168 457,98 470,104 320,174"
            fill="#D48455"
            stroke="#6E3111"
            strokeWidth="1.2"
          />
          {/* Crisp seam highlight showing Wall D directly abutting Wall A's end stud */}
          <line x1="307" y1="168" x2="307" y2="230" stroke="#FFCF00" strokeWidth="2.4" strokeLinecap="round" />

          {/* Ornate Front Window + Flower Sill on Wall A */}
          <polygon
            points="370,199 418,176 418,140 370,163"
            fill="#E0F2FE"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <polygon points="367,202 421,176 421,169 367,195" fill="#E4CD9E" stroke="#78350F" strokeWidth="1" />
          <circle cx="385" cy="187" r="4.2" fill="#4B9F4A" stroke="#166534" strokeWidth="0.9" />
          <circle cx="401" cy="179" r="4.2" fill="#EF4444" stroke="#991B1B" strokeWidth="0.9" />
        </g>

        {/* Crisp Callout Labels with leader lines */}
        <g fontSize="11" fontWeight="800">
          {/* Wall C (Back-Left) */}
          <line x1="142" y1="62" x2="210" y2="74" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="18" y="48" width="126" height="24" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="81" y="64" textAnchor="middle" fill="#1E293B">{s.diagramWallC}</text>

          {/* Wall B (Back-Right) */}
          <line x1="498" y1="62" x2="430" y2="78" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="496" y="48" width="126" height="24" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="559" y="64" textAnchor="middle" fill="#1E293B">{s.diagramWallB}</text>

          {/* Wall D (Front-Left) */}
          <line x1="142" y1="184" x2="212" y2="170" stroke="#006CB7" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="18" y="172" width="126" height="24" rx="8" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
          <text x="81" y="188" textAnchor="middle" fill="#006CB7">{s.diagramWallD}</text>

          {/* Wall A (Front-Right) */}
          <line x1="498" y1="184" x2="428" y2="170" stroke="#006CB7" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="496" y="172" width="126" height="24" rx="8" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
          <text x="559" y="188" textAnchor="middle" fill="#006CB7">{s.diagramWallA}</text>

          {/* Direct Butt Joint Callout (pointing right to the yellow seam line!) */}
          <line x1="307" y1="216" x2="216" y2="254" stroke="#D97706" strokeWidth="1.4" />
          <circle cx="307" cy="216" r="3.5" fill="#FFCF00" stroke="#B45309" strokeWidth="1.2" />
          <rect x="52" y="246" width="218" height="24" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.2" />
          <text x="161" y="262" textAnchor="middle" fill="#92400E">{s.diagramCorner}</text>

          {/* Floor Plate Callout */}
          <line x1="418" y1="216" x2="458" y2="246" stroke="#64748B" strokeWidth="1.2" />
          <rect x="372" y="246" width="216" height="24" rx="8" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.2" />
          <text x="480" y="262" textAnchor="middle" fill="#334155">{s.diagramFloor}</text>
        </g>
      </svg>
      <p className="mt-1 text-center text-[11px] font-medium text-slate-500">
        {s.diagramCaption}
      </p>
    </div>
  );
}

export function GuideModal({ open, onClose }: GuideModalProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'studio' | 'site'>('studio');

  if (!open) return null;

  const g = t.guideModal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      data-testid="guide-modal"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top LEGO accent stripe */}
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#FFCF00]" />
          <div className="w-24 bg-[#006CB7]" />
          <div className="w-12 bg-[#D01012]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFCF00] text-[#1E293B] shadow-xs">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#1E293B]">{g.title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{g.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={g.close}
            data-testid="close-guide-modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2-Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            data-testid="guide-tab-studio"
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
              activeTab === 'studio'
                ? 'bg-[#006CB7] text-white shadow-xs'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            <Boxes className="h-4 w-4" />
            <span>{g.tabStudio}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('site')}
            data-testid="guide-tab-site"
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
              activeTab === 'site'
                ? 'bg-[#FFCF00] text-[#1E293B] shadow-xs ring-1 ring-amber-400'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>{g.tabSite}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="lego-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {activeTab === 'studio' ? (
            <>
              <p className="text-xs leading-relaxed text-slate-600">{g.studio.intro}</p>

              {/* Illustrated 4-Wall Open-Top Room Diagram */}
              <StudioRoomAssemblyDiagram />

              {/* 4 Illustrated Steps */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {g.studio.steps.map((step, idx) => (
                  <div
                    key={step.title}
                    className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#006CB7] font-mono text-xs font-extrabold text-white">
                        {idx + 1}
                      </span>
                      <h4 className="text-xs font-extrabold text-[#1E293B]">{step.title}</h4>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">{step.desc}</p>
                  </div>
                ))}
              </div>

              {/* Pro Tip Box */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-3">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <div className="text-xs font-extrabold text-amber-950">
                    {g.studio.proTipTitle}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-amber-900/90">
                    {g.studio.proTipBody}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-slate-600">{g.site.intro}</p>

              {/* 4 Website Workflow Cards */}
              <div className="space-y-2.5">
                {g.site.steps.map((step) => (
                  <div
                    key={step.badge}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:bg-white"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFCF00] font-mono text-xs font-extrabold text-[#1E293B] shadow-2xs">
                      {step.badge}
                    </span>
                    <div>
                      <h4 className="text-xs font-extrabold text-[#1E293B]">{step.title}</h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Handy Shortcuts & Features */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#006CB7]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{g.site.shortcutsTitle}</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {g.site.shortcuts.map((line) => (
                    <div
                      key={line}
                      className="flex items-start gap-1.5 text-[11px] font-medium text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#006CB7] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#005a99] cursor-pointer"
          >
            {g.close}
          </button>
        </div>
      </div>
    </div>
  );
}
