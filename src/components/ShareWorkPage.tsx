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
  User,
} from 'lucide-react';
import {
  applyNotFoundDocumentSeo,
  applyWorkDocumentSeo,
  buildAppDeepLink,
  buildCanonicalWatchUrl,
  fetchShareWork,
  MediaType,
  ShareWorkData,
} from '../data/worksCatalog';

interface ShareWorkPageProps {
  workType?: MediaType;
  workId?: string;
  workQuery?: string;
  workYear?: string;
  invalidRoute?: boolean;
  overrides?: Partial<ShareWorkData>;
  onNavigateToApp: () => void;
  onNavigateToWatch?: (slug: string) => void;
  onBackHome: () => void;
}

type AppCheckStatus = 'checking' | 'installed' | 'not-installed';

export const ShareWorkPage: React.FC<ShareWorkPageProps> = ({
  workType,
  workId,
  workQuery,
  workYear,
  invalidRoute,
  overrides,
  onNavigateToApp,
  onNavigateToWatch,
  onBackHome,
}) => {
  const [work, setWork] = useState<ShareWorkData | null>(null);
  const [loading, setLoading] = useState(!invalidRoute);
  const [notFound, setNotFound] = useState(Boolean(invalidRoute));
  const [loadError, setLoadError] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);
  const [failedCastPhotos, setFailedCastPhotos] = useState<Record<number, boolean>>({});
  const [appStatus, setAppStatus] = useState<AppCheckStatus>('checking');
  const [openingApp, setOpeningApp] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (invalidRoute) {
      setLoading(false);
      setNotFound(true);
      setWork(null);
      applyNotFoundDocumentSeo();
      return;
    }

    let active = true;
    setLoading(true);
    setNotFound(false);
    setLoadError(false);
    setPosterError(false);
    setBackdropError(false);
    setFailedCastPhotos({});

    fetchShareWork({
      type: workType,
      id: workId,
      query: workQuery,
      year: workYear,
      overrides,
    })
      .then(({ work: data, notFound: isMissing }) => {
        if (!active) return;
        if (isMissing || !data) {
          setNotFound(true);
          setWork(null);
          applyNotFoundDocumentSeo();
        } else {
          setWork(data);
          applyWorkDocumentSeo(data);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setWork(null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [workType, workId, workQuery, workYear, invalidRoute, overrides]);

  // Automatic silent check whether I CINEMA app handles the custom scheme on this device
  useEffect(() => {
    if (!work) return;
    let settled = false;
    setAppStatus('checking');
    setOpeningApp(false);

    const deepLink = buildAppDeepLink(work.type, work.id);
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
  }, [work]);

  const handleWatchInApp = () => {
    if (!work) return;
    const deepLink = buildAppDeepLink(work.type, work.id);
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
    if (!work) return;
    try {
      await navigator.clipboard.writeText(buildCanonicalWatchUrl(work.slug));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!loading && (notFound || loadError || !work)) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-8 pt-16 pb-28 text-center">
        <div className="glass-box rounded-2xl p-8 sm:p-12">
          <div className="glass-control w-16 h-16 rounded-full mx-auto flex items-center justify-center border-[#C6140B]/50 mb-5">
            <Film className="w-8 h-8 text-white/80" />
          </div>
          <h1 className="font-almarai text-2xl sm:text-3xl font-extrabold text-glass-white">
            {loadError ? 'تعذر تحميل بيانات العمل حالياً' : 'العمل غير موجود'}
          </h1>
          <p className="font-almarai mt-3 text-sm sm:text-base font-light text-slate-300 leading-relaxed">
            {loadError
              ? 'يرجى المحاولة مرة أخرى بعد لحظات أو العودة إلى الصفحة الرئيسية.'
              : 'لم نعثر على فيلم أو مسلسل مطابق لهذا الرابط. تأكد من صحة اسم العمل أو الرابط.'}
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="glass-control font-almarai inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 text-[#FACC15] shrink-0" />
              <span>العودة إلى الرئيسية</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToApp}
              className="font-almarai inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-extrabold text-white bg-[#C6140B] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تحميل تطبيق I CINEMA</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const typeLabel = work?.type === 'tv' ? 'مسلسل' : 'فيلم';
  const heroImageUrl =
    !backdropError && work?.backdrop
      ? work.backdrop
      : !posterError && work?.poster
        ? work.poster
        : undefined;

  return (
    <section className="relative pb-24">
      {/* Floating Top Download Button (Slim, Unobtrusive, Navigates Directly to /app) */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:bottom-auto sm:top-[88px] sm:left-6 sm:translate-x-0 z-30">
        <button
          type="button"
          onClick={onNavigateToApp}
          className="font-almarai inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-[#C6140B] border border-white/25 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.65)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>تحميل تطبيق I CINEMA</span>
        </button>
      </div>

      {/* Wide Fading Cinematic Hero Backdrop */}
      <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[460px] overflow-hidden">
        {heroImageUrl ? (
          <img
            src={heroImageUrl}
            alt={work?.title || 'I CINEMA'}
            referrerPolicy="no-referrer"
            onError={() => {
              if (!backdropError && work?.backdrop) {
                setBackdropError(true);
              } else {
                setPosterError(true);
              }
            }}
            className="w-full h-full object-cover object-center opacity-75"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#04151F]/60 via-[#020F17]/40 to-transparent" />
        )}

        {/* Smooth Multi-Stop Fade Directly Into #020F17 Canvas (Zero Indigo Box Edges) */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,15,23,0.45) 0%, rgba(2,15,23,0.22) 38%, rgba(2,15,23,0.82) 78%, #020F17 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(90deg, rgba(2,15,23,0.72) 0%, transparent 25%, transparent 75%, rgba(2,15,23,0.72) 100%)',
          }}
        />

        {/* Back to Home & Copy Share Link Over Top Fade */}
        <div className="absolute top-5 right-4 left-4 max-w-5xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="glass-control font-almarai inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>العودة للرئيسية</span>
          </button>

          {work && (
            <button
              type="button"
              onClick={handleCopyLink}
              className="glass-control font-almarai inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#FACC15] shrink-0" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>مشاركة العمل</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Work Details Container Overlapping Wide Fade Seamlessly */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 -mt-36 sm:-mt-48">
        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-9">
          {/* Portrait Poster (2:3) */}
          <div className="w-44 sm:w-56 md:w-60 shrink-0 aspect-[2/3] rounded-2xl overflow-hidden bg-black/40 shadow-2xl">
            {loading ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-7 h-7 animate-spin text-[#C6140B]" />
                <span className="font-almarai text-xs font-light">
                  جاري التحميل...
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
              <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-white/[0.04]">
                <Film className="w-9 h-9 text-white/80 mb-3" />
                <p className="font-logo-wide text-xs text-glass-white" dir="ltr">
                  I CINEMA
                </p>
                <p className="font-almarai text-xs font-bold text-white mt-2 line-clamp-3">
                  {work?.title}
                </p>
              </div>
            )}
          </div>

          {/* Primary Title, Metadata Row, Rating & Watch Now Action */}
          <div className="flex-1 text-center md:text-right pb-2">
            {!loading && work && (
              <div className="font-almarai flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs sm:text-sm font-light text-slate-300 tabular-nums">
                <span className="font-bold text-white">{typeLabel}</span>
                {work.year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{work.year}</span>
                  </>
                )}
                {work.genres && work.genres.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{work.genres.slice(0, 3).join('، ')}</span>
                  </>
                )}
                {work.seasonsCount && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{work.seasonsCount} موسم</span>
                  </>
                )}
                {work.episodesCount && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{work.episodesCount} حلقة</span>
                  </>
                )}
              </div>
            )}

            <h1 className="font-almarai mt-3 text-3xl sm:text-5xl font-extrabold text-glass-white leading-tight [text-wrap:balance]">
              {loading ? 'جاري البحث عن العمل...' : work?.title}
            </h1>

            {work?.englishTitle && (
              <p
                dir="ltr"
                className="font-latin text-xs sm:text-sm font-medium text-slate-400 mt-1.5"
              >
                {work.englishTitle}
              </p>
            )}

            {/* Rating Inline (Zero-Pill Clean Display) */}
            {!loading && work && (
              <div className="mt-4 inline-flex items-center gap-2 text-sm sm:text-base">
                <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15] shrink-0" />
                <span className="font-almarai font-light text-slate-300">
                  التقييم العام:
                </span>
                <span
                  dir="ltr"
                  className="font-latin font-extrabold text-[#FACC15] tabular-nums"
                >
                  {work.rating && work.rating !== '—'
                    ? `${work.rating} / 10`
                    : 'متوفر في التطبيق'}
                </span>
                {work.voteCount && work.voteCount > 0 && (
                  <span className="font-almarai text-xs font-light text-slate-400 tabular-nums">
                    ({work.voteCount.toLocaleString('en-US')} تقييم)
                  </span>
                )}
              </div>
            )}

            {/* Automatic App Check CTA */}
            {!loading && work && (
              <div className="mt-6 max-w-md mx-auto md:mx-0">
                {appStatus === 'checking' ? (
                  <div className="w-full py-3.5 px-6 rounded-xl bg-white/[0.04] inline-flex items-center justify-center gap-2.5 text-sm font-almarai text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin text-[#FACC15] shrink-0" />
                    <span>جاري التحقق التلقائي من توفر التطبيق...</span>
                  </div>
                ) : appStatus === 'installed' ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleWatchInApp}
                      disabled={openingApp}
                      className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-[#020F17] bg-[#FACC15] hover:bg-[#FDE047] transition-all whitespace-nowrap cursor-pointer disabled:opacity-75"
                    >
                      {openingApp ? (
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                      ) : (
                        <Play className="w-5 h-5 fill-[#020F17] shrink-0" />
                      )}
                      <span>
                        {openingApp ? 'جاري الفتح في التطبيق...' : 'شاهد الآن'}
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
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={onNavigateToApp}
                      className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-white bg-[#C6140B] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-5 h-5 shrink-0" />
                      <span>تحميل مباشر للمشاهدة</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleWatchInApp}
                      className="font-almarai text-xs font-light text-slate-400 hover:text-[#FACC15] transition-colors cursor-pointer"
                    >
                      لديك التطبيق مثبتاً؟ اضغط هنا للانتقال للمشاهدة مباشرة
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Story Section (Ultra-Transparent Borderless Glass) */}
        <article className="glass-box mt-10 p-6 sm:p-8 rounded-2xl">
          <h2 className="font-almarai text-lg font-extrabold text-glass-white mb-3">
            قصة العمل
          </h2>
          <p className="font-almarai text-sm sm:text-base font-light text-slate-300 leading-relaxed whitespace-pre-line">
            {loading ? 'جاري جلب قصة العمل...' : work?.story}
          </p>
        </article>

        {/* Cast Section (Ultra-Transparent Borderless Glass) */}
        {work?.cast && work.cast.length > 0 && (
          <div className="mt-10">
            <h2 className="font-almarai text-lg font-extrabold text-glass-white mb-5">
              أبرز الممثلين
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {work.cast.map((person, index) => (
                <div
                  key={`${person.name}-${index}`}
                  className="glass-box rounded-2xl p-4 flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-white/[0.06] shrink-0 flex items-center justify-center">
                    {person.photo && !failedCastPhotos[index] ? (
                      <img
                        src={person.photo}
                        alt={person.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedCastPhotos((prev) => ({
                            ...prev,
                            [index]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-almarai text-xs sm:text-sm font-bold text-white truncate">
                      {person.name}
                    </p>
                    {person.character && (
                      <p className="font-almarai text-xs font-light text-slate-400 truncate mt-0.5">
                        {person.character}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Works (Real Crawlable <a href="/watch/..."> Links) */}
        {work?.related && work.related.length > 0 && (
          <nav aria-label="أعمال مشابهة" className="mt-12">
            <h2 className="font-almarai text-lg font-extrabold text-glass-white mb-5">
              أعمال مشابهة
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {work.related.slice(0, 8).map((item) => {
                const href = `/watch/${encodeURIComponent(item.slug)}`;
                return (
                  <a
                    key={`${item.type}-${item.id}`}
                    href={href}
                    onClick={(e) => {
                      if (
                        onNavigateToWatch &&
                        !e.metaKey &&
                        !e.ctrlKey &&
                        !e.shiftKey &&
                        !e.altKey &&
                        e.button === 0
                      ) {
                        e.preventDefault();
                        onNavigateToWatch(item.slug);
                      }
                    }}
                    className="glass-box group rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="aspect-[2/3] w-full overflow-hidden bg-white/[0.04]">
                      {item.poster ? (
                        <img
                          src={item.poster}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-4 text-center">
                          <Film className="w-8 h-8 text-white/50" />
                        </div>
                      )}
                    </div>
                    <div className="p-3.5">
                      <p className="font-almarai text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug">
                        {item.title}
                      </p>
                      <p className="font-almarai text-[11px] font-light text-slate-400 mt-1 tabular-nums">
                        {item.type === 'tv' ? 'مسلسل' : 'فيلم'}
                        {item.year ? ` · ${item.year}` : ''}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </section>
  );
};
