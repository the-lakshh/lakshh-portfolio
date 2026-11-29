import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  Gamepad2,
  Mail,
  Moon,
  Sparkles,
  Sun,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HudModals, type ActiveModal } from './components/HudModals';
import { RecruiterView } from './components/RecruiterView';
import { VoxelWorldCanvas } from './components/VoxelWorldCanvas';
import {
  ACHIEVEMENTS,
  BADGE_META,
  BIOMES,
  CERTIFICATES,
  CLASS_CONFIG,
  DEFAULT_GALLERY_PHOTOS,
  EXPERIENCE_ROLES,
  HERO_PHOTO_PATH,
  MYSTERY_FUN_FACTS,
  PROFILE,
  PROJECTS,
  type BadgeId,
  type BiomeId,
  type PortfolioClass,
} from './data/portfolioData';
import type { InteractionAction } from './three/voxelModels';
import { voxelSound } from './utils/sound';

const VALID_BIOMES = new Set<BiomeId>(BIOMES.map((b) => b.id));

function parseHashBiome(): BiomeId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '').toLowerCase() as BiomeId;
  return VALID_BIOMES.has(raw) ? raw : 'home';
}

export default function App() {
  const [activeBiome, setActiveBiome] = useState<BiomeId>(() => parseHashBiome());
  const [activeClass, setActiveClass] = useState<PortfolioClass>('builder');
  const [recruiterMode, setRecruiterMode] = useState<boolean>(false);
  const [showPlayerCard, setShowPlayerCard] = useState<boolean>(() => parseHashBiome() === 'home');
  const [isNight, setIsNight] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [showDpad, setShowDpad] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const [visitedBiomes, setVisitedBiomes] = useState<Set<BiomeId>>(
    () => new Set<BiomeId>([parseHashBiome()]),
  );
  const [earnedBadges, setEarnedBadges] = useState<Set<BadgeId>>(() => new Set<BadgeId>());
  const [viewedPhotoIds, setViewedPhotoIds] = useState<Set<string>>(() => new Set<string>());

  // Mystery Cube fun-facts progression
  const [secretFactCursor, setSecretFactCursor] = useState<number>(0);
  const [revealedFacts, setRevealedFacts] = useState<Set<number>>(() => new Set<number>());

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const moveVectorRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashBiome();
      setActiveBiome(next);
      setVisitedBiomes((prev) => new Set(prev).add(next));
      if (next === 'home') {
        setShowPlayerCard(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  const unlockBadge = useCallback(
    (badge: BadgeId) => {
      setEarnedBadges((prev) => {
        if (prev.has(badge)) return prev;
        const next = new Set(prev);
        next.add(badge);
        voxelSound.playBadge();
        showToast(`Badge unlocked: ${BADGE_META[badge].title} (+${BADGE_META[badge].xpReward} XP)`);
        return next;
      });
    },
    [showToast],
  );

  // Track viewed gallery frames to award "Journey Complete" when all 11 are viewed
  useEffect(() => {
    if (activeModal?.type !== 'gallery') return;
    const photoId = activeModal.photoId;
    setViewedPhotoIds((prev) => {
      if (prev.has(photoId)) return prev;
      const next = new Set(prev);
      next.add(photoId);
      if (next.size >= DEFAULT_GALLERY_PHOTOS.length) {
        unlockBadge('journeyComplete');
      }
      return next;
    });
  }, [activeModal, unlockBadge]);

  const navigateToBiome = useCallback((biomeId: BiomeId) => {
    voxelSound.playPortal();
    setActiveBiome(biomeId);
    setVisitedBiomes((prev) => new Set(prev).add(biomeId));
    setRecruiterMode(false);
    if (biomeId !== 'home') {
      setShowPlayerCard(false);
    }
    const targetHash = `#${biomeId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  const jumpToRecruiterResume = useCallback(() => {
    voxelSound.playClick();
    setActiveModal(null);
    setRecruiterMode(true);
    window.setTimeout(() => {
      const el = document.getElementById('recruiter-resume');
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }, 80);
  }, [prefersReducedMotion]);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    voxelSound.setEnabled(next);
    if (next) {
      voxelSound.playClick();
    }
  };

  const revealSecretFactAtCursor = useCallback(() => {
    const idx = secretFactCursor % MYSTERY_FUN_FACTS.length;
    setRevealedFacts((prev) => {
      const next = new Set(prev);
      next.add(idx);
      if (next.size >= MYSTERY_FUN_FACTS.length) {
        unlockBadge('secretFinder');
      }
      return next;
    });
    setSecretFactCursor((c) => (c + 1) % MYSTERY_FUN_FACTS.length);
    setActiveModal({ type: 'secret', factIndex: idx, burstKey: Date.now() });
  }, [secretFactCursor, unlockBadge]);

  const handleWorldInteract = useCallback(
    (action: InteractionAction) => {
      voxelSound.playClick();
      if (action.type === 'biome') {
        navigateToBiome(action.biomeId);
        return;
      }
      if (action.type === 'about') {
        setActiveModal({ type: 'about' });
        return;
      }
      if (action.type === 'project') {
        unlockBadge('quest');
        setActiveModal({ type: 'project', projectId: action.projectId });
        return;
      }
      if (action.type === 'skills') {
        unlockBadge('inventory');
        setActiveModal({ type: 'skills', group: action.group });
        return;
      }
      if (action.type === 'gallery') {
        unlockBadge('gallery');
        setActiveModal({ type: 'gallery', photoId: action.photoId });
        return;
      }
      if (action.type === 'experience') {
        setActiveModal({ type: 'experience', roleId: action.roleId });
        return;
      }
      if (action.type === 'certificate') {
        setActiveModal({ type: 'certificate', certId: action.certId });
        return;
      }
      if (action.type === 'achievement') {
        setActiveModal({ type: 'achievement', achievementId: action.achievementId });
        return;
      }
      if (action.type === 'contact') {
        setActiveModal({ type: 'contact' });
        return;
      }
      if (action.type === 'secret') {
        revealSecretFactAtCursor();
      }
    },
    [navigateToBiome, revealSecretFactAtCursor, unlockBadge],
  );

  const { xpPercent, bonusXp } = useMemo(() => {
    const biomeXp = Math.min(visitedBiomes.size, BIOMES.length) * 5; // 8 * 5 = 40
    let standardBadgesXp = 0;
    let bonus = 0;
    earnedBadges.forEach((b) => {
      if (b === 'secretFinder') {
        bonus += BADGE_META[b].xpReward;
      } else {
        standardBadgesXp += BADGE_META[b].xpReward;
      }
    });
    return {
      xpPercent: Math.min(100, biomeXp + standardBadgesXp),
      bonusXp: bonus,
    };
  }, [visitedBiomes, earnedBadges]);

  const hireMeUnlocked = xpPercent + bonusXp >= 100;
  const currentBiome = BIOMES.find((b) => b.id === activeBiome) || BIOMES[0];

  const sortedProjects = useMemo(
    () =>
      [...PROJECTS].sort((a, b) =>
        activeClass === 'builder'
          ? a.builderOrder - b.builderOrder
          : a.pipelineOrder - b.pipelineOrder,
      ),
    [activeClass],
  );

  const setDpad = (x: number, z: number) => {
    moveVectorRef.current = { x, z };
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Restored Clean 3-Zone Top Header: Brand | Biome Navigation | Recruiter Mode Toggle */}
      <header className="fixed top-0 right-0 left-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-slate-800 bg-slate-950/95 px-4 sm:px-6">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigateToBiome('home');
          }}
          className="font-pixel text-xs text-teal-400 hover:text-teal-300 focus-visible:outline-2 focus-visible:outline-teal-400 whitespace-nowrap shrink-0 sm:text-sm"
        >
          Lakshmi M
        </a>

        <nav
          aria-label="World Biomes"
          className="no-scrollbar hidden items-center gap-5 overflow-x-auto text-xs font-medium text-slate-300 lg:flex"
        >
          {BIOMES.map((b) => {
            const isActive = !recruiterMode && activeBiome === b.id;
            return (
              <a
                key={b.id}
                href={b.hash}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToBiome(b.id);
                }}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-400 ${
                  isActive
                    ? 'border-teal-400 font-semibold text-white'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {b.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            voxelSound.playClick();
            setRecruiterMode((prev) => !prev);
          }}
          className={`voxel-btn inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-400 ${
            recruiterMode
              ? 'bg-amber-600 text-white hover:bg-amber-500'
              : 'bg-teal-600 text-white hover:bg-teal-500'
          }`}
        >
          {recruiterMode ? (
            <>
              <Gamepad2 className="h-4 w-4" />
              <span>3D World</span>
            </>
          ) : (
            <>
              <UserCheck className="h-4 w-4" />
              <span>Recruiter Mode</span>
            </>
          )}
        </button>
      </header>

      {recruiterMode ? (
        <div className="h-full overflow-y-auto">
          <RecruiterView
            activeClass={activeClass}
            galleryPhotos={DEFAULT_GALLERY_PHOTOS}
            viewedPhotoIds={viewedPhotoIds}
            prefersReducedMotion={prefersReducedMotion}
            onChangeClass={(c) => {
              voxelSound.playClick();
              setActiveClass(c);
            }}
            onSwitchTo3D={() => setRecruiterMode(false)}
            onOpenModal={(m) => setActiveModal(m)}
          />
        </div>
      ) : (
        <div className="relative h-full w-full pt-14">
          {/* Isolated 3D WebGL Canvas */}
          <VoxelWorldCanvas
            activeBiome={activeBiome}
            isNight={isNight}
            prefersReducedMotion={prefersReducedMotion}
            galleryPhotos={DEFAULT_GALLERY_PHOTOS}
            moveVectorRef={moveVectorRef}
            onInteract={handleWorldInteract}
            onHoverLabel={setHoverLabel}
          />

          {/* Top Plain-English One-Line Summary + Compact XP Indicator */}
          <div className="pointer-events-none fixed top-16 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:right-6 sm:left-6">
            <div className="pointer-events-auto voxel-panel flex max-w-2xl items-center gap-2.5 bg-slate-950/90 px-3 py-1.5 text-xs">
              <span className="font-vt text-base text-teal-400 whitespace-nowrap">
                {currentBiome.biomeName}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                |
              </span>
              <p className="text-slate-200">{currentBiome.summary}</p>
            </div>

            <div className="pointer-events-auto voxel-panel flex items-center gap-2.5 bg-slate-950/90 px-3 py-1.5 text-xs">
              <span className="font-vt text-base text-amber-400">
                XP {xpPercent}%{bonusXp > 0 ? ` (+${bonusXp})` : ''}
              </span>
              <div className="h-2 w-16 border border-slate-700 bg-slate-900">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
              <span className="text-slate-300 whitespace-nowrap">
                Badges {earnedBadges.size}/5
              </span>
              {hireMeUnlocked && (
                <button
                  type="button"
                  onClick={() => setActiveModal({ type: 'contact' })}
                  className="voxel-btn bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-emerald-500 whitespace-nowrap"
                >
                  Hire Me
                </button>
              )}
            </div>
          </div>

          {/* 3D Raycast Hover Tooltip */}
          {hoverLabel && (
            <div className="pointer-events-none fixed top-28 left-1/2 z-20 -translate-x-1/2 border border-teal-400 bg-slate-950/95 px-3 py-1 text-xs font-semibold text-teal-200">
              Click: {hoverLabel}
            </div>
          )}

          {/* Badge / Action Toast */}
          {toastText && (
            <div
              role="status"
              className="pointer-events-none fixed top-28 right-4 z-30 border-2 border-amber-400 bg-slate-950 px-4 py-2 text-xs font-semibold text-amber-200 sm:right-6"
            >
              {toastText}
            </div>
          )}

          {/* Home Spawn Village PLAYER CARD with Main Hero Photo */}
          {activeBiome === 'home' && showPlayerCard && (
            <aside
              aria-label="Player Card"
              className="voxel-panel fixed top-32 left-4 z-20 w-[calc(100vw-2rem)] max-w-md bg-slate-950/95 p-4 sm:left-6"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-vt text-lg text-teal-400">PLAYER CARD · LEVEL 21</p>
                <button
                  type="button"
                  onClick={() => setShowPlayerCard(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Minimize
                </button>
              </div>

              <div className="mt-2 flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => handleWorldInteract({ type: 'gallery', photoId: 'photo-hero' })}
                  title="Player One has entered the world."
                  className="h-20 w-20 shrink-0 overflow-hidden border-2 border-amber-400 bg-slate-900 focus-visible:outline-2 focus-visible:outline-teal-400"
                >
                  <img
                    src={HERO_PHOTO_PATH}
                    alt="Lakshmi M — Player One"
                    className="h-full w-full object-cover"
                  />
                </button>
                <div>
                  <h1 className="text-sm font-bold leading-snug text-white sm:text-base">
                    {PROFILE.playerHeadline}
                  </h1>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {CLASS_CONFIG[activeClass].heroLine}
                  </p>
                </div>
              </div>

              {/* Class Select */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    voxelSound.playClick();
                    setActiveClass('builder');
                  }}
                  className={`voxel-btn px-2.5 py-1.5 text-xs font-semibold ${
                    activeClass === 'builder'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Builder (SWE)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    voxelSound.playClick();
                    setActiveClass('pipeline');
                  }}
                  className={`voxel-btn px-2.5 py-1.5 text-xs font-semibold ${
                    activeClass === 'pipeline'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Pipeline Eng (DevOps)
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    voxelSound.playPortal();
                    setShowPlayerCard(false);
                    navigateToBiome('projects');
                  }}
                  className="voxel-btn bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap"
                >
                  Start Adventure
                </button>
                <button
                  type="button"
                  onClick={() => {
                    voxelSound.playClick();
                    setRecruiterMode(true);
                  }}
                  className="voxel-btn bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap"
                >
                  Recruiter Mode
                </button>
                <button
                  type="button"
                  onClick={jumpToRecruiterResume}
                  className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-teal-300 hover:bg-slate-700 whitespace-nowrap"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </button>
              </div>
            </aside>
          )}

          {/* Contextual Biome Quick-Action Card */}
          {activeBiome !== 'home' && (
            <div className="voxel-panel fixed top-32 left-4 z-20 max-w-xs bg-slate-950/92 p-3.5 sm:left-6">
              {activeBiome === 'about' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    B.E. CSE at ATME College of Engineering (2023–2027, CGPA 8.54/10).
                  </p>
                  <button
                    type="button"
                    onClick={() => handleWorldInteract({ type: 'about' })}
                    className="voxel-btn w-full bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-500"
                  >
                    Open About House
                  </button>
                </div>
              )}
              {activeBiome === 'projects' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    Click a 3D quest sign or pick a quest below:
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {sortedProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleWorldInteract({ type: 'project', projectId: p.id })}
                        className="voxel-btn bg-slate-800 px-2.5 py-1.5 text-left text-xs font-medium text-slate-100 hover:bg-blue-700"
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {activeBiome === 'skills' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    Click any chest in the cave or open the full skill chest grid:
                  </p>
                  <button
                    type="button"
                    onClick={() => handleWorldInteract({ type: 'skills' })}
                    className="voxel-btn w-full bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    Open Skill Inventory
                  </button>
                </div>
              )}
              {activeBiome === 'experience' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    Click any wing door or certificate in the 3D Guild Hall:
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {EXPERIENCE_ROLES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleWorldInteract({ type: 'experience', roleId: r.id })}
                        className="voxel-btn bg-slate-800 px-2.5 py-1.5 text-left text-xs font-medium text-slate-100 hover:bg-sky-700"
                      >
                        {r.wing === 'technical' ? 'Tech: ' : 'Lead: '}
                        {r.role}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        handleWorldInteract({
                          type: 'certificate',
                          certId: CERTIFICATES[0].id,
                        })
                      }
                      className="voxel-btn bg-sky-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
                    >
                      View Certificates
                    </button>
                  </div>
                </div>
              )}
              {activeBiome === 'journey' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    11-Frame Gallery Wall ({viewedPhotoIds.size}/11 viewed). Click any wall frame:
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleWorldInteract({
                        type: 'gallery',
                        photoId: DEFAULT_GALLERY_PHOTOS[0].id,
                      })
                    }
                    className="voxel-btn w-full bg-orange-600 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-500"
                  >
                    Open 11-Frame Gallery
                  </button>
                </div>
              )}
              {activeBiome === 'achievements' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    Click any pedestal tome or inspect publications &amp; credentials:
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleWorldInteract({
                        type: 'achievement',
                        achievementId: ACHIEVEMENTS[0].id,
                      })
                    }
                    className="voxel-btn inline-flex w-full items-center justify-center gap-1.5 bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Open Library Records</span>
                  </button>
                </div>
              )}
              {activeBiome === 'contact' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    {PROFILE.email} · Mysuru, India
                  </p>
                  <button
                    type="button"
                    onClick={() => handleWorldInteract({ type: 'contact' })}
                    className="voxel-btn inline-flex w-full items-center justify-center gap-1.5 bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Let&apos;s Talk</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* On-Screen Walk D-Pad */}
          {showDpad && (
            <div
              aria-label="Movement controls"
              className="voxel-panel fixed right-4 bottom-28 z-20 grid grid-cols-3 gap-1 bg-slate-950/90 p-2"
            >
              <div />
              <button
                type="button"
                aria-label="Walk Forward"
                onPointerDown={() => setDpad(0, -1)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                className="voxel-btn flex h-11 w-11 items-center justify-center bg-slate-800 text-white"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Walk Left"
                onPointerDown={() => setDpad(-1, 0)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                className="voxel-btn flex h-11 w-11 items-center justify-center bg-slate-800 text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Walk Backward"
                onPointerDown={() => setDpad(0, 1)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                className="voxel-btn flex h-11 w-11 items-center justify-center bg-slate-800 text-white"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Walk Right"
                onPointerDown={() => setDpad(1, 0)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                className="voxel-btn flex h-11 w-11 items-center justify-center bg-slate-800 text-white"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Restored Collapsible Bottom Control Dock */}
          <div className="pointer-events-none fixed right-3 bottom-3 left-3 z-20 flex flex-col items-end gap-2 sm:right-6 sm:left-6">
            <button
              type="button"
              onClick={() => {
                voxelSound.playClick();
                setDockCollapsed((prev) => !prev);
              }}
              aria-expanded={!dockCollapsed}
              className="pointer-events-auto voxel-btn inline-flex items-center gap-1.5 bg-slate-900/95 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <footer className="pointer-events-auto voxel-panel w-full bg-slate-950/92 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Biome Quick-Travel Row */}
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                    {BIOMES.map((b) => {
                      const active = activeBiome === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => navigateToBiome(b.id)}
                          className={`voxel-btn px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                            active
                              ? 'bg-teal-600 text-white'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {b.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Utility Controls Row */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        voxelSound.playClick();
                        setActiveClass((c) => (c === 'builder' ? 'pipeline' : 'builder'));
                      }}
                      className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-700 whitespace-nowrap"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Class: {activeClass === 'builder' ? 'Builder' : 'Pipeline'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        voxelSound.playClick();
                        setIsNight((n) => !n);
                      }}
                      aria-label={isNight ? 'Switch to Day sky' : 'Switch to Night sky'}
                      className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                    >
                      {isNight ? (
                        <Sun className="h-3.5 w-3.5 text-amber-300" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-sky-300" />
                      )}
                      <span>{isNight ? 'Day' : 'Night'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleSound}
                      aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
                      className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                    >
                      {soundOn ? (
                        <Volume2 className="h-3.5 w-3.5 text-teal-300" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span>{soundOn ? 'Sound On' : 'Muted'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowDpad((d) => !d)}
                      className={`voxel-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                        showDpad
                          ? 'bg-teal-700 text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>Walk Pad</span>
                    </button>

                    <button
                      type="button"
                      onClick={jumpToRecruiterResume}
                      className="voxel-btn inline-flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-teal-300 hover:bg-slate-700 whitespace-nowrap"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Resume</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveModal({ type: 'contact' })}
                      className="voxel-btn inline-flex items-center gap-1.5 bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Contact</span>
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-1.5 text-[11px] text-slate-400">
                  <span>
                    Drag to orbit · Scroll to zoom · WASD to walk · Find Mystery Cube NW of Spawn
                  </span>
                  <span className="font-semibold text-slate-300">Built by Lakshh</span>
                </div>
              </footer>
            )}
          </div>
        </div>
      )}

      <HudModals
        modal={activeModal}
        activeClass={activeClass}
        galleryPhotos={DEFAULT_GALLERY_PHOTOS}
        viewedPhotoIds={viewedPhotoIds}
        revealedFacts={revealedFacts}
        prefersReducedMotion={prefersReducedMotion}
        onClose={() => setActiveModal(null)}
        onSelectModal={setActiveModal}
        onNextSecretFact={revealSecretFactAtCursor}
      />
    </div>
  );
}
