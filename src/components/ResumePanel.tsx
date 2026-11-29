import { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, FileText, Globe } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EXPERIENCE_ROLES,
  PROFILE,
  PROJECTS,
  SKILL_SLOTS,
} from '../data/portfolioData';
import { RESUME_PDF_BASE64, RESUME_PDF_DATA_URI } from '../data/embeddedResume';

export function ResumePanel() {
  const [viewMode, setViewMode] = useState<'pdf' | 'html'>('pdf');

  const blobUrl = useMemo(() => {
    try {
      const binary = atob(RESUME_PDF_BASE64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  const activePdfHref = blobUrl || RESUME_PDF_DATA_URI;

  const htmlResumeContent = (
    <div className="space-y-6 bg-white p-6 text-slate-900 sm:p-8">
      <div className="border-b-2 border-slate-900 pb-4">
        <h3 className="text-2xl font-bold tracking-tight text-slate-950">{PROFILE.name}</h3>
        <p className="mt-1 text-xs font-medium text-slate-700">
          {PROFILE.phone} · {PROFILE.location} · {PROFILE.email} · {PROFILE.githubHandle} ·{' '}
          {PROFILE.linkedinHandle}
        </p>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Professional Summary
        </h4>
        <p className="mt-2 text-sm leading-relaxed text-slate-800">
          {PROFILE.bio} Seeking Software Engineer Intern / DevOps Engineer Intern roles.
        </p>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Technical Skills
        </h4>
        <div className="mt-2 space-y-1 text-sm text-slate-800">
          <p>
            <strong>Build:</strong>{' '}
            {SKILL_SLOTS.filter((s) => s.group === 'Build')
              .map((s) => s.name)
              .join(', ')}
          </p>
          <p>
            <strong>Data:</strong>{' '}
            {SKILL_SLOTS.filter((s) => s.group === 'Data')
              .map((s) => s.name)
              .join(', ')}
          </p>
          <p>
            <strong>Ship (DevOps):</strong>{' '}
            {SKILL_SLOTS.filter((s) => s.group === 'Ship')
              .map((s) => s.name)
              .join(', ')}
          </p>
          <p>
            <strong>AI / Automation:</strong>{' '}
            {SKILL_SLOTS.filter((s) => s.group === 'AI / Automation')
              .map((s) => s.name)
              .join(', ')}
          </p>
        </div>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Education
        </h4>
        <div className="mt-2 space-y-2">
          {PROFILE.education.map((edu) => (
            <div key={edu.school} className="flex flex-wrap justify-between gap-2 text-sm">
              <div>
                <p className="font-semibold text-slate-950">{edu.school}</p>
                <p className="text-slate-700">{edu.degree}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-700">{edu.period}</p>
                <p className="font-semibold text-slate-950">{edu.score}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Experience
        </h4>
        <div className="mt-2 space-y-3">
          {EXPERIENCE_ROLES.map((role) => (
            <div key={role.id} className="text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold text-slate-950">
                  {role.role}, {role.organization}
                </p>
                <span className="text-xs text-slate-600">{role.dates}</span>
              </div>
              <p className="mt-0.5 text-slate-800">{role.whatIDid}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Projects
        </h4>
        <div className="mt-2 space-y-3">
          {PROJECTS.map((proj) => (
            <div key={proj.id} className="text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold text-slate-950">
                  {proj.title}: {proj.subtitle}
                </p>
                <span className="text-xs text-slate-600">{proj.stack.join(', ')}</span>
              </div>
              <p className="mt-0.5 text-slate-800">{proj.outcome}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Publications &amp; Certifications
        </h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-800">
          {ACHIEVEMENTS.map((ach) => (
            <li key={ach.id}>
              <strong>{ach.title}</strong> — {ach.issuer} ({ach.date}, {ach.credentialOrDoi})
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
          Languages
        </h4>
        <p className="mt-2 text-sm text-slate-800">
          {PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}
        </p>
      </div>
    </div>
  );

  return (
    <div className="voxel-panel bg-slate-900 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Resume · Lakshmi_M_SDE.pdf</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Embedded PDF preview with instant native HTML fallback so it always loads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-slate-700 bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'pdf'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              PDF Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode('html')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'html'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              HTML Resume
            </button>
          </div>

          <a
            href={RESUME_PDF_DATA_URI}
            download="Lakshmi_M_Resume.pdf"
            className="voxel-btn inline-flex items-center gap-1.5 bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-500 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </a>

          <a
            href={activePdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open in new tab</span>
          </a>
        </div>
      </div>

      <div className="mt-4 overflow-hidden border border-slate-700 bg-slate-950">
        {viewMode === 'pdf' ? (
          <div className="relative">
            <object
              data={activePdfHref}
              type="application/pdf"
              className="h-[560px] w-full"
              aria-label="Lakshmi M Resume PDF Preview"
            >
              {/* Automatic native HTML fallback if embedded PDF viewer is unsupported or blocked */}
              {htmlResumeContent}
            </object>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900 px-4 py-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-teal-400" />
                <span>Blank PDF box on mobile or restricted browser?</span>
              </span>
              <button
                type="button"
                onClick={() => setViewMode('html')}
                className="inline-flex items-center gap-1 font-semibold text-teal-300 hover:underline"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Switch to Clean HTML Resume</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="max-h-[620px] overflow-y-auto">{htmlResumeContent}</div>
        )}
      </div>
    </div>
  );
}
