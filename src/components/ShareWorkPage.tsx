import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Film,
  Loader2,
  Play,
  Share2,
  Star,
} from 'lucide-react';
import {
  buildAppDeepLink,
  buildShareUrl,
  fetchShareWork,
  MediaType,
  ShareWorkData,
} from '../data/worksCatalog';

interface ShareWorkPageProps {
  workType: MediaType;
  workId: string;
  overrides?: Partial<ShareWorkData>;
  onNavigateToApp: () => void;
  onBackHome: () => void;
}

type AppCheckStatus = 'checking' | 'installed' | 'not-installed';

export const ShareWorkPage: React.FC<ShareWorkPageProps> = ({
  workType,
  workId,
  overrides,
  onNavigateToApp,
  onBackHome,
}) => {
  const [work, setWork] = useState<ShareWorkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [appStatus, setAppStatus] = useState<AppCheckStatus>('checking');
  const [openingApp, setOpeningApp] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    setPosterError(false);

    fetchShareWork(workType, workId, overrides)
      .then((data) => {
        if (!active) return;
        setWork(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setWork({
          id: workId,
          type: workType,
          title:
            overrides?.title ||
            (workType === 'tv' ? `مسلسل رقم ${workId}` : `فيلم رقم ${workId}`),
          story:
            overrides?.story ||
            'هذا العمل متاح للمشاهدة عبر تطبيق I CINEMA. انتقل للمشاهدة إذا كان التطبيق مثبتاً، أو حمّل التطبيق مباشرة.',
          rating: overrides?.rating || '—',
          year: overrides?.year || '',
          genres: [],
          poster: overrides?.poster,
          source: 'fallback',
        });
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [workType, workId, overrides]);

  // Automatic silent check whether I CINEMA app handles the custom scheme on this device
  useEffect(() => {
    let settled = false;
    setAppStatus('checking');
    setOpeningApp(false);

    const deepLink = buildAppDeepLink(workType, workId);
    const probeFrame = document.createElement('iframe');
    probeFrame.style.display = 'none';
    probeFrame.setAttribute('aria-hidden', 'true');

    const markInstalled = () => {
      if (settled) return;
      settled = true;
      setAppStatus('installed');
      cleanup();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        markInstalled();
      }
    };

    const cleanup = () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', markInstalled);
      window.removeEventListener('blur', markInstalled);
      if (probeFrame.parentNode) {
        probeFrame.parentNode.removeChild(probeFrame);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', markInstalled);
    window.addEventListener('blur', markInstalled);

    try {
      probeFrame.src = deepLink;
      document.body.appendChild(probeFrame);
    } catch {
      // Ignore probe block by strict browsers
    }

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      setAppStatus(document.hidden ? 'installed' : 'not-installed');
      cleanup();
    }, 1100);

    return () => {
      settled = true;
      window.clearTimeout(timer);
      cleanup();
    };
  }, [workType, workId]);

  const handleWatchInApp = () => {
    const deepLink = buildAppDeepLink(workType, workId);
    setOpeningApp(true);

    let appOpened = false;
    const onHiddenOrBlur = () => {
      if (document.hidden) {
        appOpened = true;
        setAppStatus('installed');
        setOpeningApp(false);
        cleanup();
      }
    };

    const cleanup = () => {
      document.removeEventListener('visibilitychange', onHiddenOrBlur);
      window.removeEventListener('pagehide', onHiddenOrBlur);
    };

    document.addEventListener('visibilitychange', onHiddenOrBlur);
    window.addEventListener('pagehide', onHiddenOrBlur);

    window.location.href = deepLink;

    window.setTimeout(() => {
      cleanup();
      setOpeningApp(false);
      if (!appOpened && !document.hidden) {
        setAppStatus('not-installed');
        onNavigateToApp();
      }
    }, 1400);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(workType, workId));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const typeLabel = workType === 'tv' ? 'مسلسل' : 'فيلم';

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 pt-6 pb-20">
      {/* Top Action Strip: Back Home + Share Copy */}
      <div className="flex items-center justify-between gap-3 mb-7">
        <button
          type="button"
          onClick={onBackHome}
          className="glass-control font-almarai inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 text-[#FACC15] shrink-0" />
          <span>العودة إلى الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="glass-control font-almarai inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[#FACC15] shrink-0" />
              <span>تم نسخ الرابط</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 text-slate-300 shrink-0" />
              <span>نسخ رابط العمل</span>
            </>
          )}
        </button>
      </div>

      {/* Centered Tall Portrait Card (#101E29 Glass Surface) */}
      <article className="glass-box rounded-2xl p-6 sm:p-10 text-center">
        {/* Centered Tall Portrait Poster (2:3 Aspect Ratio) */}
        <div className="w-56 sm:w-64 md:w-72 mx-auto aspect-[2/3] rounded-2xl overflow-hidden bg-[#04151F] border border-white/15 shadow-2xl relative">
          {loading ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[#04151F] text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-[#C6140B]" />
              <span className="font-almarai text-xs font-light">
                جاري تحميل بيانات العمل...
              </span>
            </div>
          ) : work?.poster && !posterError ? (
            <img
              src={work.poster}
              alt={work.title}
              referrerPolicy="no-referrer"
              onError={() => setPosterError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#101E29] via-[#04151F] to-[#020F17]">
              <div className="glass-control w-16 h-16 rounded-full flex items-center justify-center border-[#C6140B]/60 mb-4">
                <Film className="w-8 h-8 text-white" />
              </div>
              <p className="font-logo-wide text-sm text-glass-white" dir="ltr">
                I CINEMA
              </p>
              <p className="font-almarai text-sm font-bold text-white mt-2 line-clamp-3">
                {work?.title}
              </p>
            </div>
          )}
        </div>

        {/* Metadata, Title, Rating & Story */}
        <div className="mt-7 max-w-xl mx-auto">
          <div className="font-almarai flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-light text-slate-400 tabular-nums">
            <span className="font-bold text-white">{typeLabel}</span>
            {work?.year && (
              <>
                <span aria-hidden="true">·</span>
                <span>{work.year}</span>
              </>
            )}
            {work?.genres && work.genres.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{work.genres.slice(0, 3).join('، ')}</span>
              </>
            )}
          </div>

          <h1 className="font-almarai mt-3 text-2xl sm:text-4xl font-extrabold text-glass-white leading-tight [text-wrap:balance]">
            {loading ? 'جاري تحميل العنوان...' : work?.title}
          </h1>

          {work?.englishTitle && (
            <p
              dir="ltr"
              className="font-latin text-xs sm:text-sm font-medium text-slate-400 mt-1.5"
            >
              {work.englishTitle}
            </p>
          )}

          {/* Centered Rating Display */}
          <div className="mt-5 inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-xl bg-[#04151F]/80 border border-white/12">
            <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15] shrink-0" />
            <span className="font-almarai text-xs sm:text-sm font-light text-slate-300">
              التقييم:
            </span>
            <span
              dir="ltr"
              className="font-latin text-sm sm:text-base font-extrabold text-[#FACC15] tabular-nums"
            >
              {work?.rating && work.rating !== '—' ? `${work.rating} / 10` : 'متوفر في التطبيق'}
            </span>
          </div>

          {/* Story Section */}
          <div className="mt-7 pt-6 border-t border-white/10 text-right">
            <h2 className="font-almarai text-sm font-bold text-white mb-2">
              قصة العمل
            </h2>
            <p className="font-almarai text-sm sm:text-base font-light text-slate-300 leading-relaxed">
              {loading
                ? 'جاري جلب قصة العمل من قاعدة البيانات...'
                : work?.story}
            </p>
            {loadError && (
              <p className="font-almarai text-xs font-light text-slate-400 mt-2">
                تظهر البطاقة الاحتياطية لعدم توفر اتصال مباشر بمزود البيانات حالياً.
              </p>
            )}
          </div>

          {/* Automatic App Check Action Zone */}
          <div className="mt-8 pt-6 border-t border-white/10">
            {appStatus === 'checking' ? (
              <div className="w-full py-4 px-6 rounded-xl bg-[#04151F]/80 border border-white/12 inline-flex items-center justify-center gap-3 text-sm font-almarai text-slate-300">
                <Loader2 className="w-4 h-4 animate-spin text-[#FACC15] shrink-0" />
                <span>جاري التحقق التلقائي من توفر تطبيق I CINEMA على جهازك...</span>
              </div>
            ) : appStatus === 'installed' ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleWatchInApp}
                  disabled={openingApp}
                  className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-[#020F17] bg-[#FACC15] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-[#FDE047] transition-all whitespace-nowrap cursor-pointer disabled:opacity-75"
                >
                  {openingApp ? (
                    <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                  ) : (
                    <Play className="w-5 h-5 fill-[#020F17] shrink-0" />
                  )}
                  <span>
                    {openingApp ? 'جاري الفتح في التطبيق...' : 'شاهد الآن · انتقل للمشاهدة'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onNavigateToApp}
                  className="font-almarai text-xs font-light text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  لم يفتح التطبيق؟ انتقل لصفحة التحميل المباشر
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onNavigateToApp}
                  className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-white bg-[#C6140B] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-5 h-5 shrink-0" />
                  <span>تحميل مباشر — تطبيق I CINEMA</span>
                </button>
                <button
                  type="button"
                  onClick={handleWatchInApp}
                  className="font-almarai text-xs font-light text-slate-400 hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  لديك التطبيق مثبتاً بالفعل؟ اضغط هنا للانتقال للمشاهدة مباشرة
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    </section>
  );
};
