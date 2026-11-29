import { useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  ImagePlus,
  Mail,
  MapPin,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATES,
  CLASS_CONFIG,
  EXPERIENCE_ROLES,
  HERO_PHOTO_PATH,
  PROFILE,
  PROJECTS,
  SKILL_SLOTS,
  type GalleryPhoto,
  type PortfolioClass,
  type SkillSlot,
} from '../data/portfolioData';
import type { ActiveModal } from './HudModals';
import { ResumePanel } from './ResumePanel';

interface RecruiterViewProps {
  activeClass: PortfolioClass;
  galleryPhotos: GalleryPhoto[];
  viewedPhotoIds: Set<string>;
  prefersReducedMotion: boolean;
  onChangeClass: (next: PortfolioClass) => void;
  onSwitchTo3D: () => void;
  onOpenModal: (modal: ActiveModal) => void;
}

export function RecruiterView({
  activeClass,
  galleryPhotos,
  viewedPhotoIds,
  prefersReducedMotion,
  onChangeClass,
  onSwitchTo3D,
  onOpenModal,
}: RecruiterViewProps) {
  const [selectedSkill, setSelectedSkill] = useState<SkillSlot>(SKILL_SLOTS[0]);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [stripPaused, setStripPaused] = useState(false);
  const stripScrollRef = useRef<HTMLDivElement | null>(null);

  const sortedProjects = [...PROJECTS].sort((a, b) =>
    activeClass === 'builder' ? a.builderOrder - b.builderOrder : a.pipelineOrder - b.pipelineOrder,
  );

  const techRoles = EXPERIENCE_ROLES.filter((r) => r.wing === 'technical');
  const nonTechRoles = EXPERIENCE_ROLES.filter((r) => r.wing === 'non-technical');
  const skillGroups: SkillSlot['group'][] = ['Build', 'Data', 'Ship', 'AI / Automation'];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const scrollEventsStrip = (dir: -1 | 1) => {
    const el = stripScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 280, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const jumpToResume = () => {
    const el = document.getElementById('recruiter-resume');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto max-w-6xl space-y-12 px-4 pt-20 pb-16 sm:px-6">
        {/* Hero / Player Card Summary with Main Hero Photo */}
        <section className="voxel-panel bg-slate-900 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="h-28 w-28 shrink-0 overflow-hidden border-2 border-teal-400 bg-slate-950">
                <img
                  src={HERO_PHOTO_PATH}
                  alt="Lakshmi M portrait"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="max-w-2xl space-y-2">
                <p className="font-vt text-lg text-teal-400">
                  Recruiter Mode · Fast 2D Readable Portfolio
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {PROFILE.playerHeadline}
                </h1>
                <p className="text-sm leading-relaxed text-slate-300">
                  {CLASS_CONFIG[activeClass].heroLine}
                </p>
                <p className="text-xs text-slate-400">
                  {PROFILE.location} · {PROFILE.email} · {PROFILE.phone}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                type="button"
                onClick={jumpToResume}
                className="voxel-btn inline-flex items-center gap-2 bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-500 whitespace-nowrap"
              >
                <FileText className="h-4 w-4" />
                <span>Jump to Resume</span>
              </button>
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="voxel-btn inline-flex items-center gap-2 bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-500 whitespace-nowrap"
              >
                <Box className="h-4 w-4" />
                <span>Explore 3D World</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs font-semibold text-slate-300">Role Emphasis</p>
              <p className="text-xs text-slate-400">{CLASS_CONFIG[activeClass].focusSummary}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChangeClass('builder')}
                className={`voxel-btn px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                  activeClass === 'builder'
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Builder (Software Developer)
              </button>
              <button
                type="button"
                onClick={() => onChangeClass('pipeline')}
                className={`voxel-btn px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                  activeClass === 'pipeline'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Pipeline Engineer (DevOps)
              </button>
            </div>
          </div>
        </section>

        {/* Change 3: Embedded Base64 Resume Preview + Native HTML Fallback */}
        <section id="recruiter-resume" className="scroll-mt-14 space-y-3">
          <ResumePanel />
        </section>

        {/* Change 5: Experience Two-Column Technical | Non-Technical + Certificates */}
        <section id="recruiter-experience" className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-xl font-bold text-white">
              Experience · Technical &amp; Non-Technical
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {activeClass === 'builder'
                ? 'Technical engineering internships and campus workshops highlighted first.'
                : 'Automation, reliability validation, and team delivery highlights emphasized.'}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Technical Column */}
            <div
              className={`space-y-4 border p-4 ${
                activeClass === 'builder'
                  ? 'border-teal-500/80 bg-slate-900'
                  : 'border-slate-800 bg-slate-900'
              }`}
            >
              <h3 className="font-vt text-2xl text-sky-400">Technical Wing</h3>
              {techRoles.map((r) => {
                const cert = r.certificateId
                  ? CERTIFICATES.find((c) => c.id === r.certificateId)
                  : undefined;
                return (
                  <article key={r.id} className="border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-base font-bold text-white">{r.role}</h4>
                      <span className="font-mono-code text-xs text-slate-400">{r.dates}</span>
                    </div>
                    <p className="text-xs font-medium text-sky-300">{r.organization}</p>
                    <p className="mt-2 text-sm text-slate-300">{r.whatIDid}</p>
                    {activeClass === 'pipeline' && (
                      <p className="mt-2 border-t border-slate-800 pt-2 text-xs text-amber-300">
                        <strong>Delivery / Automation:</strong> {r.pipelineNote}
                      </p>
                    )}
                    <p className="mt-2 font-mono-code text-xs text-teal-300">
                      {r.skillsGained.join(' · ')}
                    </p>
                    {cert && (
                      <button
                        type="button"
                        onClick={() => onOpenModal({ type: 'certificate', certId: cert.id })}
                        className="mt-3 flex w-full items-center gap-3 border border-sky-700/70 bg-slate-900 p-2 text-left hover:border-sky-400"
                      >
                        {cert.dataUri ? (
                          <img
                            src={cert.dataUri}
                            alt={cert.title}
                            className="h-12 w-16 shrink-0 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 shrink-0 items-center justify-center border border-dashed border-slate-700 text-[10px]">
                            Add cert
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-semibold text-white">{cert.title}</p>
                          <p className="text-[11px] text-sky-300">Click to enlarge certificate</p>
                        </div>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Non-Technical Column */}
            <div className="space-y-4 border border-slate-800 bg-slate-900 p-4">
              <h3 className="font-vt text-2xl text-amber-400">Non-Technical Wing</h3>
              {nonTechRoles.map((r) => (
                <article key={r.id} className="border border-slate-800 bg-slate-950/70 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-base font-bold text-white">{r.role}</h4>
                    <span className="font-mono-code text-xs text-slate-400">{r.dates}</span>
                  </div>
                  <p className="text-xs font-medium text-amber-300">{r.organization}</p>
                  <p className="mt-2 text-sm text-slate-300">{r.whatIDid}</p>
                  {activeClass === 'pipeline' && (
                    <p className="mt-2 border-t border-slate-800 pt-2 text-xs text-amber-300">
                      <strong>Operations / Coordination:</strong> {r.pipelineNote}
                    </p>
                  )}
                  <p className="mt-2 font-mono-code text-xs text-teal-300">
                    {r.skillsGained.join(' · ')}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Change 4: Auto-Scrolling Events Gallery Strip (11 photos, pauses on hover/touch, swipe fallback on reduced motion) */}
        <section id="recruiter-events" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-xl font-bold text-white">
                Events ({viewedPhotoIds.size}/11 viewed)
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Continuous showcase of talks, hackathons, tech summits, and campus workshops. Hover or touch to pause; click any photo for the lightbox.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollEventsStrip(-1)}
                aria-label="Scroll events left"
                className="voxel-btn flex h-9 w-9 items-center justify-center bg-slate-800 text-white hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollEventsStrip(1)}
                aria-label="Scroll events right"
                className="voxel-btn flex h-9 w-9 items-center justify-center bg-slate-800 text-white hover:bg-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={stripScrollRef}
            onTouchStart={() => setStripPaused(true)}
            onTouchEnd={() => setStripPaused(false)}
            className={`events-marquee-container overflow-x-auto border border-slate-800 bg-slate-900 p-4 ${
              stripPaused ? 'events-marquee-paused' : ''
            }`}
          >
            <div className="events-marquee-track gap-4">
              {galleryPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onOpenModal({ type: 'gallery', photoId: photo.id })}
                  className="voxel-panel flex w-64 shrink-0 flex-col bg-slate-950 p-3 text-left hover:border-amber-400"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                    {photo.dataUri ? (
                      <img
                        src={photo.dataUri}
                        alt={photo.eventName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-slate-700 text-slate-300">
                        <ImagePlus className="h-5 w-5 text-amber-400" />
                        <span className="font-pixel mt-2 text-[10px]">Add photo</span>
                      </div>
                    )}
                    <span className="font-mono-code absolute top-2 left-2 bg-slate-950/90 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                      {photo.slot}/11
                    </span>
                  </div>
                  <p className="mt-2.5 truncate text-sm font-bold text-white">{photo.eventName}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{photo.datePlace}</p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-300">{photo.caption}</p>
                </button>
              ))}

              {/* Duplicate set for seamless CSS loop (hidden automatically under prefers-reduced-motion) */}
              {galleryPhotos.map((photo) => (
                <button
                  key={`dup-${photo.id}`}
                  type="button"
                  aria-hidden="true"
                  tabIndex={-1}
                  onClick={() => onOpenModal({ type: 'gallery', photoId: photo.id })}
                  className="events-marquee-duplicate voxel-panel flex w-64 shrink-0 flex-col bg-slate-950 p-3 text-left hover:border-amber-400"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                    {photo.dataUri ? (
                      <img
                        src={photo.dataUri}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-slate-700 text-slate-300">
                        <ImagePlus className="h-5 w-5 text-amber-400" />
                        <span className="font-pixel mt-2 text-[10px]">Add photo</span>
                      </div>
                    )}
                    <span className="font-mono-code absolute top-2 left-2 bg-slate-950/90 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                      {photo.slot}/11
                    </span>
                  </div>
                  <p className="mt-2.5 truncate text-sm font-bold text-white">{photo.eventName}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{photo.datePlace}</p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-300">{photo.caption}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="recruiter-projects" className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-xl font-bold text-white">Projects</h2>
            <p className="mt-1 text-sm text-slate-400">
              Four shipped full-stack, AI, computer vision, and automation projects ordered for{' '}
              {CLASS_CONFIG[activeClass].roleTitle} review.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {sortedProjects.map((proj) => (
              <article
                key={proj.id}
                className="voxel-panel flex flex-col justify-between bg-slate-900 p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">{proj.title}</h3>
                      <p className="text-xs text-slate-400">{proj.subtitle}</p>
                    </div>
                    {proj.badgeNote && (
                      <span className="font-mono-code text-right text-xs text-amber-300">
                        {proj.badgeNote}
                      </span>
                    )}
                  </div>
                  <p className="font-mono-code text-xs text-teal-300">
                    {proj.stack.join(' · ')}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-300">{proj.outcome}</p>
                  <div className="border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200">
                    <span className="font-semibold text-teal-400">
                      {activeClass === 'builder' ? 'Builder Note: ' : 'Pipeline Note: '}
                    </span>
                    {activeClass === 'builder' ? proj.builderHighlight : proj.pipelineHighlight}
                  </div>
                </div>
                <div className="mt-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenModal({ type: 'project', projectId: proj.id })}
                    className="text-xs font-semibold text-teal-300 hover:underline"
                  >
                    Open full quest brief →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="recruiter-skills" className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-xl font-bold text-white">Technical Skills Inventory</h2>
            <p className="mt-1 text-sm text-slate-400">
              Hover or select any tool to view where it was applied; highlighted slots match{' '}
              {CLASS_CONFIG[activeClass].name}.
            </p>
          </div>
          <div className="border border-teal-700/70 bg-slate-900 p-4">
            <p className="text-sm font-bold text-white">
              {selectedSkill.name} ·{' '}
              <span className="font-normal text-teal-300">{selectedSkill.group}</span>
            </p>
            <p className="mt-1 text-sm text-slate-300">{selectedSkill.usedIn}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {skillGroups.map((grp) => (
              <div key={grp} className="border border-slate-800 bg-slate-900 p-4">
                <h3 className="font-vt text-xl text-slate-200">{grp}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SKILL_SLOTS.filter((s) => s.group === grp).map((slot) => {
                    const highlighted = slot.emphasis.includes(activeClass);
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onMouseEnter={() => setSelectedSkill(slot)}
                        onFocus={() => setSelectedSkill(slot)}
                        onClick={() => setSelectedSkill(slot)}
                        className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                          highlighted
                            ? 'border-teal-400 bg-slate-800 text-white'
                            : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {slot.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Education, Languages & Achievements */}
        <section id="recruiter-library" className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-xl font-bold text-white">Education &amp; Languages</h2>
              <p className="mt-1 text-sm text-slate-400">
                B.E. Computer Science &amp; Engineering with strong academic record.
              </p>
            </div>
            {PROFILE.education.map((edu) => (
              <div key={edu.school} className="border border-slate-800 bg-slate-900 p-4">
                <p className="font-semibold text-white">{edu.school}</p>
                <p className="mt-1 text-sm text-slate-300">{edu.degree}</p>
                <p className="mt-1 font-mono-code text-xs text-teal-300">
                  {edu.period} · {edu.score}
                </p>
              </div>
            ))}
            <div className="border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm font-semibold text-white">Languages</p>
              <p className="mt-1 text-sm text-slate-300">
                {PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-xl font-bold text-white">Publications &amp; Certifications</h2>
              <p className="mt-1 text-sm text-slate-400">
                Peer-reviewed research and verified industry simulations.
              </p>
            </div>
            {ACHIEVEMENTS.map((ach) => (
              <div key={ach.id} className="border border-slate-800 bg-slate-900 p-4">
                <div className="flex items-start gap-2.5">
                  {ach.id === 'ijrpr' || ach.id === 'icdscnc' ? (
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  ) : (
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-white">{ach.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {ach.issuer} · {ach.date}
                    </p>
                    <p className="mt-1 font-mono-code text-xs text-violet-300">
                      {ach.credentialOrDoi}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="recruiter-contact" className="voxel-panel bg-slate-900 p-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-white">Contact Lakshmi M</h2>
              <p className="mt-1 text-sm text-slate-300">
                Available for Software Engineer Intern &amp; DevOps Engineer Intern roles.
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {PROFILE.location} · {PROFILE.phone}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${PROFILE.email}?subject=Internship%20Opportunity%20for%20Lakshmi%20M`}
                className="voxel-btn inline-flex items-center gap-2 bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Mail className="h-4 w-4" />
                <span>Let&apos;s Talk</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="voxel-btn inline-flex items-center gap-2 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                {copiedEmail ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedEmail ? 'Email Copied' : PROFILE.email}</span>
              </button>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="voxel-btn inline-flex items-center gap-2 bg-slate-800 px-4 py-2.5 text-xs font-medium text-teal-300 hover:bg-slate-700"
              >
                <span>LinkedIn</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="voxel-btn inline-flex items-center gap-2 bg-slate-800 px-4 py-2.5 text-xs font-medium text-teal-300 hover:bg-slate-700"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>

        <footer className="border-t border-slate-800 pt-6 text-center text-xs text-slate-400">
          Built by Lakshh
        </footer>
      </main>
    </div>
  );
}
