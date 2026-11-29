import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATES,
  CLASS_CONFIG,
  EXPERIENCE_ROLES,
  MYSTERY_FUN_FACTS,
  PROFILE,
  PROJECTS,
  SKILL_SLOTS,
  type GalleryPhoto,
  type PortfolioClass,
  type SkillSlot,
} from '../data/portfolioData';
import { ResumePanel } from './ResumePanel';

export type ActiveModal =
  | { type: 'about' }
  | { type: 'project'; projectId: string }
  | { type: 'skills'; group?: string }
  | { type: 'gallery'; photoId: string }
  | { type: 'experience'; roleId: string }
  | { type: 'certificate'; certId: string }
  | { type: 'achievement'; achievementId: string }
  | { type: 'contact' }
  | { type: 'resume' }
  | { type: 'secret'; factIndex: number; burstKey: number }
  | null;

interface HudModalsProps {
  modal: ActiveModal;
  activeClass: PortfolioClass;
  galleryPhotos: GalleryPhoto[];
  viewedPhotoIds: Set<string>;
  revealedFacts: Set<number>;
  prefersReducedMotion: boolean;
  onClose: () => void;
  onSelectModal: (next: ActiveModal) => void;
  onNextSecretFact: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', color: '#fbbf24', delay: '0ms' },
  { left: '16%', color: '#14b8a6', delay: '60ms' },
  { left: '24%', color: '#38bdf8', delay: '30ms' },
  { left: '34%', color: '#f97316', delay: '90ms' },
  { left: '44%', color: '#10b981', delay: '20ms' },
  { left: '54%', color: '#ec4899', delay: '70ms' },
  { left: '64%', color: '#fbbf24', delay: '40ms' },
  { left: '74%', color: '#38bdf8', delay: '10ms' },
  { left: '84%', color: '#14b8a6', delay: '80ms' },
  { left: '92%', color: '#a855f7', delay: '50ms' },
];

export function HudModals({
  modal,
  activeClass,
  galleryPhotos,
  viewedPhotoIds,
  revealedFacts,
  prefersReducedMotion,
  onClose,
  onSelectModal,
  onNextSecretFact,
}: HudModalsProps) {
  const [hoveredSkill, setHoveredSkill] = useState<SkillSlot | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, onClose]);

  // Pixel-font typewriter effect for Mystery Cube Fun Facts
  const secretFactText =
    modal?.type === 'secret'
      ? MYSTERY_FUN_FACTS[modal.factIndex % MYSTERY_FUN_FACTS.length]
      : '';
  const secretBurstKey = modal?.type === 'secret' ? modal.burstKey : 0;

  useEffect(() => {
    if (modal?.type !== 'secret') return;
    if (prefersReducedMotion) {
      setTypedText(secretFactText);
      return;
    }
    setTypedText('');
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setTypedText(secretFactText.slice(0, idx));
      if (idx >= secretFactText.length) {
        window.clearInterval(timer);
      }
    }, 22);
    return () => window.clearInterval(timer);
  }, [modal?.type, secretFactText, secretBurstKey, prefersReducedMotion]);

  if (!modal) return null;

  const sortedProjects = [...PROJECTS].sort((a, b) =>
    activeClass === 'builder' ? a.builderOrder - b.builderOrder : a.pipelineOrder - b.pipelineOrder,
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="voxel-panel relative max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-slate-900 p-6 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="voxel-btn absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center bg-slate-800 text-slate-200 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-teal-400"
        >
          <X className="h-5 w-5" />
        </button>

        {modal.type === 'about' && (
          <div className="space-y-6 pr-8">
            <div>
              <p className="font-vt text-lg text-amber-400">About House · Mysuru, India</p>
              <h2 className="mt-1 text-2xl font-bold text-white">{PROFILE.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{PROFILE.bio}</p>
            </div>

            <div className="border-t border-slate-800 pt-4">
              <h3 className="font-vt text-xl text-teal-400">Education</h3>
              <div className="mt-3 space-y-4">
                {PROFILE.education.map((edu) => (
                  <div key={edu.school} className="border border-slate-800 bg-slate-950/60 p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-white">{edu.school}</p>
                      <span className="font-mono-code text-xs text-slate-400">{edu.period}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-300">
                      {edu.degree} · <span className="font-semibold text-teal-300">{edu.score}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4">
              <h3 className="font-vt text-xl text-teal-400">Languages</h3>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PROFILE.languages.map((lang) => (
                  <div
                    key={lang.name}
                    className="flex items-center justify-between border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-white">{lang.name}</span>
                    <span className="text-xs text-slate-400">{lang.level}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {modal.type === 'project' && (() => {
          const proj =
            PROJECTS.find((p) => p.id === modal.projectId) || sortedProjects[0];
          return (
            <div className="space-y-5 pr-6">
              <div>
                <p className="font-vt text-lg text-amber-400">
                  Quest Log · {CLASS_CONFIG[activeClass].name} View ({CLASS_CONFIG[activeClass].roleTitle})
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">{proj.title}</h2>
                <p className="text-sm text-slate-300">{proj.subtitle}</p>
                <p className="mt-2 font-mono-code text-xs text-teal-300">
                  {proj.stack.join(' · ')}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-slate-800 bg-slate-950/60 p-4">
                  <p className="font-vt text-lg text-slate-300">The Problem</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-200">{proj.problem}</p>
                </div>
                <div className="border border-slate-800 bg-slate-950/60 p-4">
                  <p className="font-vt text-lg text-teal-400">The Outcome</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-200">{proj.outcome}</p>
                </div>
              </div>

              <div className="border border-teal-700/70 bg-teal-950/35 p-4">
                <p className="font-vt text-lg text-teal-300">
                  {activeClass === 'builder'
                    ? 'Builder Highlight (Software Developer)'
                    : 'Pipeline Engineer Highlight (DevOps)'}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-100">
                  {activeClass === 'builder' ? proj.builderHighlight : proj.pipelineHighlight}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <p className="mb-2 text-xs text-slate-400">Switch Quest:</p>
                <div className="flex flex-wrap gap-2">
                  {sortedProjects.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectModal({ type: 'project', projectId: item.id })}
                      className={`voxel-btn px-3 py-2 text-xs font-medium whitespace-nowrap ${
                        item.id === proj.id
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {modal.type === 'skills' && (() => {
          const groups: SkillSlot['group'][] = ['Build', 'Data', 'Ship', 'AI / Automation'];
          const activeSlot = hoveredSkill || SKILL_SLOTS[0];
          return (
            <div className="space-y-5 pr-6">
              <div>
                <p className="font-vt text-lg text-emerald-400">
                  Inventory Cave · Glowing slots match {CLASS_CONFIG[activeClass].name} ({CLASS_CONFIG[activeClass].roleTitle})
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">Engineering Hotbar &amp; Chest</h2>
                <p className="mt-1 text-sm text-slate-300">
                  Hover or focus any item slot to inspect where Lakshmi used it in production or coursework.
                </p>
              </div>

              <div className="border border-teal-700/70 bg-slate-950 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-base font-bold text-white">{activeSlot.name}</p>
                    <p className="mt-0.5 text-sm text-slate-300">{activeSlot.usedIn}</p>
                  </div>
                  <span className="font-mono-code text-xs text-teal-300">{activeSlot.group}</span>
                </div>
              </div>

              <div className="space-y-4">
                {groups.map((grp) => {
                  const slots = SKILL_SLOTS.filter((s) => s.group === grp);
                  const isFocusedGroup = modal.group === grp;
                  return (
                    <div
                      key={grp}
                      className={`border p-3 ${
                        isFocusedGroup
                          ? 'border-emerald-500 bg-slate-950/90'
                          : 'border-slate-800 bg-slate-950/50'
                      }`}
                    >
                      <p className="font-vt mb-2 text-lg text-slate-200">{grp}</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                        {slots.map((slot) => {
                          const highlighted = slot.emphasis.includes(activeClass);
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onMouseEnter={() => setHoveredSkill(slot)}
                              onFocus={() => setHoveredSkill(slot)}
                              onClick={() => setHoveredSkill(slot)}
                              className={`flex flex-col items-center justify-center border-2 p-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-teal-400 ${
                                highlighted
                                  ? 'border-teal-400 bg-slate-800 text-white'
                                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              <span
                                className="font-pixel flex h-8 w-8 items-center justify-center text-[10px] text-white"
                                style={{ backgroundColor: slot.color }}
                              >
                                {slot.code}
                              </span>
                              <span className="mt-1.5 w-full truncate text-xs font-medium">
                                {slot.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {modal.type === 'gallery' && (() => {
          const activeIndex = Math.max(
            0,
            galleryPhotos.findIndex((p) => p.id === modal.photoId),
          );
          const activePhoto = galleryPhotos[activeIndex] || galleryPhotos[0];
          const prevPhoto =
            galleryPhotos[(activeIndex - 1 + galleryPhotos.length) % galleryPhotos.length];
          const nextPhoto = galleryPhotos[(activeIndex + 1) % galleryPhotos.length];

          return (
            <div className="space-y-4 pr-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-vt text-lg text-orange-400">
                    Journey Wall · Achievement Slot {activePhoto.slot}/11 ({viewedPhotoIds.size}/11 viewed)
                  </p>
                  <h2 className="mt-0.5 text-2xl font-bold text-white">{activePhoto.eventName}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {activePhoto.datePlace} · {activePhoto.role}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectModal({ type: 'gallery', photoId: prevPhoto.id })}
                    aria-label="Previous event photo"
                    className="voxel-btn flex h-9 w-9 items-center justify-center bg-slate-800 text-white hover:bg-slate-700"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectModal({ type: 'gallery', photoId: nextPhoto.id })}
                    aria-label="Next event photo"
                    className="voxel-btn flex h-9 w-9 items-center justify-center bg-slate-800 text-white hover:bg-slate-700"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="border-4 border-amber-700 bg-slate-950 p-4">
                {activePhoto.dataUri ? (
                  <img
                    src={activePhoto.dataUri}
                    alt={`${activePhoto.eventName} — ${activePhoto.role}`}
                    className="mx-auto max-h-80 w-full object-contain"
                  />
                ) : (
                  <div className="flex h-64 flex-col items-center justify-center border-2 border-dashed border-slate-700 bg-slate-900 p-6 text-center">
                    <p className="font-pixel text-xs text-slate-200">Frame {activePhoto.slot}/11</p>
                  </div>
                )}

                <div className="mt-4 border-t border-slate-800 pt-3">
                  <p className="text-sm italic text-slate-100">
                    &ldquo;{activePhoto.caption}&rdquo;
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {galleryPhotos.map((item) => {
                  const isViewed = viewedPhotoIds.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectModal({ type: 'gallery', photoId: item.id })}
                      className={`border p-2 text-left text-xs transition-colors ${
                        item.id === activePhoto.id
                          ? 'border-orange-400 bg-slate-800 text-white'
                          : isViewed
                            ? 'border-emerald-700/70 bg-slate-950/70 text-slate-200 hover:border-slate-500'
                            : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <p className="font-mono-code text-[10px] text-amber-300">
                        {item.slot}/11 {isViewed ? '✓' : ''}
                      </p>
                      <p className="mt-0.5 truncate font-semibold">{item.eventName}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {modal.type === 'experience' && (() => {
          const item =
            EXPERIENCE_ROLES.find((r) => r.id === modal.roleId) || EXPERIENCE_ROLES[0];
          const cert = item.certificateId
            ? CERTIFICATES.find((c) => c.id === item.certificateId)
            : undefined;
          return (
            <div className="space-y-5 pr-6">
              <div>
                <p className="font-vt text-lg text-sky-400">
                  Guild Hall · {item.wing === 'technical' ? 'Technical Wing' : 'Non-Technical Wing'}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">{item.role}</h2>
                <p className="mt-0.5 text-sm text-slate-300">
                  {item.organization} · {item.dates}
                </p>
              </div>

              <div className="space-y-3 border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-200">
                <p className="font-vt text-lg text-slate-300">Quest Log: What I Did</p>
                <p className="leading-relaxed">{item.whatIDid}</p>
                {activeClass === 'pipeline' && (
                  <p className="border-t border-slate-800 pt-2 text-amber-300">
                    <strong>Pipeline / Delivery Emphasis:</strong> {item.pipelineNote}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-400">Skills Gained</p>
                <p className="font-mono-code text-xs text-teal-300">
                  {item.skillsGained.join(' · ')}
                </p>
              </div>

              {cert && (
                <div className="border border-sky-700/70 bg-slate-950 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-vt text-lg text-sky-300">Framed Wing Certificate</p>
                      <p className="text-sm font-semibold text-white">{cert.title}</p>
                      <p className="text-xs text-slate-400">
                        {cert.issuer} · {cert.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectModal({ type: 'certificate', certId: cert.id })}
                      className="voxel-btn bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500"
                    >
                      Enlarge Certificate
                    </button>
                  </div>
                </div>
              )}

              <div className="border-t border-slate-800 pt-4">
                <p className="mb-2 text-xs text-slate-400">Switch Guild Role:</p>
                <div className="flex flex-wrap gap-2">
                  {EXPERIENCE_ROLES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectModal({ type: 'experience', roleId: r.id })}
                      className={`voxel-btn px-3 py-2 text-xs font-medium ${
                        r.id === item.id
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {r.role}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {modal.type === 'certificate' && (() => {
          const cert = CERTIFICATES.find((c) => c.id === modal.certId) || CERTIFICATES[0];
          return (
            <div className="space-y-4 pr-6">
              <div>
                <p className="font-vt text-lg text-sky-400">Guild Hall · Framed Certificate</p>
                <h2 className="mt-0.5 text-xl font-bold text-white">{cert.title}</h2>
                <p className="text-xs text-slate-400">
                  {cert.issuer} · {cert.date}
                </p>
              </div>
              <div className="border-4 border-sky-700 bg-slate-950 p-3">
                {cert.dataUri ? (
                  <img
                    src={cert.dataUri}
                    alt={cert.title}
                    className="mx-auto max-h-[62vh] w-full object-contain"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center border border-dashed border-slate-700 text-sm text-slate-300">
                    Add certificate
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {CERTIFICATES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectModal({ type: 'certificate', certId: c.id })}
                    className={`voxel-btn px-3 py-1.5 text-xs font-medium ${
                      c.id === cert.id
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {modal.type === 'achievement' && (() => {
          const ach =
            ACHIEVEMENTS.find((a) => a.id === modal.achievementId) || ACHIEVEMENTS[0];
          return (
            <div className="space-y-5 pr-6">
              <div>
                <p className="font-vt text-lg text-violet-400">Library · Publications &amp; Credentials</p>
                <h2 className="mt-1 text-2xl font-bold text-white">{ach.title}</h2>
                <p className="mt-1 text-sm text-slate-300">
                  {ach.issuer} · {ach.date}
                </p>
                <p className="mt-2 font-mono-code text-xs text-violet-300">{ach.credentialOrDoi}</p>
              </div>

              <div className="border border-slate-800 bg-slate-950/70 p-4 text-sm leading-relaxed text-slate-200">
                {ach.details}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {ACHIEVEMENTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectModal({ type: 'achievement', achievementId: item.id })}
                    className={`flex items-start gap-2 border p-3 text-left text-xs ${
                      item.id === ach.id
                        ? 'border-violet-400 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {item.id === 'ijrpr' || item.id === 'icdscnc' ? (
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                    ) : (
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                    )}
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-slate-400">{item.issuer}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {modal.type === 'contact' && (
          <div className="space-y-5 pr-6">
            <div>
              <p className="font-vt text-lg text-emerald-400">Contact Portal · Hire Lakshmi M</p>
              <h2 className="mt-1 text-2xl font-bold text-white">Let&apos;s Talk</h2>
              <p className="mt-1 text-sm text-slate-300">
                Seeking Software Engineer Intern and DevOps Engineer Intern opportunities. Based in {PROFILE.location}.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs text-slate-400">Email</p>
                <p className="mt-1 font-mono-code text-sm text-white break-all">{PROFILE.email}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${PROFILE.email}?subject=Internship%20Opportunity%20for%20Lakshmi%20M`}
                    className="voxel-btn inline-flex items-center gap-1.5 bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email Lakshmi</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs text-slate-400">Profiles &amp; Location</p>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-teal-300 hover:border-teal-500"
                >
                  <span>LinkedIn · {PROFILE.linkedinHandle}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-teal-300 hover:border-teal-500"
                >
                  <span>GitHub · {PROFILE.githubHandle}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <p className="flex items-center gap-1.5 pt-1 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{PROFILE.location} · {PROFILE.phone}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {modal.type === 'resume' && (
          <div className="pr-6">
            <ResumePanel />
          </div>
        )}

        {modal.type === 'secret' && (
          <div className="relative space-y-5 overflow-hidden pr-6">
            {/* Voxel Confetti Burst on each fact reveal */}
            {!prefersReducedMotion && (
              <div
                key={modal.burstKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
              >
                {CONFETTI_PIECES.map((c, idx) => (
                  <span
                    key={idx}
                    className="confetti-piece absolute top-0 h-3 w-3"
                    style={{
                      left: c.left,
                      backgroundColor: c.color,
                      animationDelay: c.delay,
                    }}
                  />
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-amber-400">
              <Sparkles className="h-5 w-5" />
              <p className="font-vt text-xl">
                Mystery Cube · Fun Facts About Lakshmi ({revealedFacts.size}/{MYSTERY_FUN_FACTS.length})
              </p>
            </div>

            <div className="min-h-28 border-2 border-amber-500/80 bg-slate-950 p-5">
              <p className="font-pixel text-xs leading-loose text-amber-200 sm:text-sm">
                {typedText}
                {typedText.length < secretFactText.length && (
                  <span className="ml-1 inline-block h-4 w-2 bg-amber-400 align-middle" />
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onNextSecretFact}
                className="voxel-btn bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500"
              >
                Reveal Next Fact ({((modal.factIndex + 1) % MYSTERY_FUN_FACTS.length) + 1}/{MYSTERY_FUN_FACTS.length})
              </button>

              {revealedFacts.size >= MYSTERY_FUN_FACTS.length ? (
                <span className="border border-emerald-500 bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  Secret Finder Badge + 50 Bonus XP Unlocked!
                </span>
              ) : (
                <span className="text-xs text-slate-400">
                  Reveal all {MYSTERY_FUN_FACTS.length} facts to unlock Secret Finder (+50 Bonus XP)
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
