/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowUpLeft,
  Download,
  ExternalLink,
  Film,
  Gamepad2,
  Globe,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Tv,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  BrandServiceKey,
  InteractiveBrandHeader,
} from './components/BrandMark';
import { SideDrawer } from './components/SideDrawer';
import { CompactSocialIcons, SOCIAL_LINKS } from './components/SocialLinks';
import { ShareWorkPage } from './components/ShareWorkPage';
import { DirectDownloadPage } from './components/DirectDownloadPage';
import { AmbientBackground } from './components/AmbientBackground';
import {
  applyStaticDocumentSeo,
  AppRoute,
  resolveAppRoute,
} from './data/worksCatalog';

const CINEMA_SHOWCASE_IMG = '/src/assets/images/showcase_i_cinema_1797924212475.jpg';
const CHAT_SHOWCASE_IMG = '/src/assets/images/showcase_i_chat_live_1797930506493.jpg';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? resolveAppRoute(window.location.pathname, window.location.search)
      : { mode: 'home' },
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cinemaImgError, setCinemaImgError] = useState(false);
  const [chatImgError, setChatImgError] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveAppRoute(window.location.pathname, window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (route.mode !== 'home') return;

    const ids = ['hero', 'apps', 'showcase', 'upcoming', 'social'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.15, 0.4, 0.7],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route.mode]);

  const navigateToApp = () => {
    setRoute({ mode: 'app' });
    if (typeof window !== 'undefined') {
      applyStaticDocumentSeo(
        'I CINEMA | تحميل التطبيق المباشر — Watch Movies & Series',
        'شاهد أحدث الأفلام والمسلسلات بجودة سينمائية فائقة على تطبيق السينما (I CINEMA). حمّل التطبيق الآن مباشرة.',
        '/app',
      );
      window.history.pushState({}, '', '/app');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToHome = () => {
    setRoute({ mode: 'home' });
    setActiveSection('hero');
    if (typeof window !== 'undefined') {
      applyStaticDocumentSeo(
        'I CINEMA & I CHAT — تجربة السينما العائلية والدردشة المؤقتة',
        'منظومة متكاملة تجمع بين مكتبة I CINEMA العائلية للأفلام والمسلسلات وتطبيق I CHAT للدردشة السرية بالرسائل المؤقتة.',
        '/',
      );
      window.history.pushState({}, '', '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToWatch = (slug: string) => {
    const nextPath = `/watch/${encodeURIComponent(slug)}`;
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', nextPath);
      setRoute(resolveAppRoute(nextPath, ''));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (sectionId: string) => {
    if (route.mode !== 'home') {
      setRoute({ mode: 'home' });
      setActiveSection(sectionId);
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', `/#${sectionId}`);
      }
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      });
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBrandHeaderSelect = (service: BrandServiceKey) => {
    if (service === 'cinema') {
      scrollToSection('cinema-card');
    } else if (service === 'chat') {
      scrollToSection('chat-card');
    } else {
      scrollToSection('hero');
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#020F17] text-white selection:bg-[#C6140B]/40 selection:text-white">
      <AmbientBackground />

      {/* Top Navigation Bar (#04151F Glass Surface): Right Edge = Tall Straight Glassy I, Left Edge = 3 Clean Lines Only */}
      <header className="glass-bar sticky top-0 z-40 border-b">
        <div className="w-full px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Far Right (RTL start): Tall Straight #C6140B I + Dual-Line 3s/2s Reveal */}
          <InteractiveBrandHeader onSelectService={handleBrandHeaderSelect} />

          {/* Center Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="font-almarai hidden lg:flex items-center gap-7 text-sm"
          >
            {[
              { id: 'hero', label: 'الرئيسية' },
              { id: 'apps', label: 'التطبيقات' },
              { id: 'showcase', label: 'المكتبة والشات' },
              { id: 'upcoming', label: 'قريباً' },
              { id: 'social', label: 'التواصل' },
            ].map((item) => {
              const isActive = route.mode === 'home' && activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className={`transition-colors whitespace-nowrap shrink-0 py-1.5 border-b-2 ${
                    isActive
                      ? 'text-white font-bold border-white/75'
                      : 'text-slate-300 font-light border-transparent hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Far Left (RTL end): Three Clean Lines ONLY (No text, no background, no frame) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={drawerOpen}
              className="group p-2 bg-transparent border-0 flex flex-col items-end justify-center gap-[6px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-md"
            >
              <span className="block w-6 h-[2px] bg-white rounded-full transition-all duration-200 group-hover:w-7" />
              <span className="block w-6 h-[2px] bg-white rounded-full transition-all duration-200" />
              <span className="block w-6 h-[2px] bg-white rounded-full transition-all duration-200 group-hover:w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {route.mode === 'share' ? (
          <ShareWorkPage
            workType={route.type}
            workId={route.id}
            workQuery={route.query}
            workYear={route.year}
            invalidRoute={route.invalidRoute}
            overrides={route.overrides}
            onNavigateToApp={navigateToApp}
            onNavigateToWatch={navigateToWatch}
            onBackHome={navigateToHome}
          />
        ) : route.mode === 'app' ? (
          <DirectDownloadPage onBackHome={navigateToHome} />
        ) : (
          <>
            {/* Compact Icon-Only Social Strip */}
            <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-7 flex justify-center">
              <CompactSocialIcons />
            </div>

        {/* Hero Section */}
        <section
          id="hero"
          className="scroll-mt-24 max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-8 sm:pt-10 sm:pb-10 text-center"
        >
          <p className="font-latin text-xs sm:text-sm font-semibold tracking-wide text-slate-400">
            <span className="text-white">I CINEMA</span>
            <span className="mx-2.5 text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-[#FACC15]">I CHAT</span>
          </p>

          <p className="font-almarai mt-4 mb-8 text-sm sm:text-base font-light text-slate-300">
            عالم واحد يجمع العائلة
          </p>

          <h1 className="font-almarai text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-glass-white leading-[1.24] tracking-tight max-w-4xl mx-auto [text-wrap:balance]">
            ترفيه سينمائي شامل لكل الفئات، وتعارف عفوي برسائل مؤقتة
          </h1>

          <p className="font-almarai mt-6 text-base sm:text-lg font-light text-slate-300 max-w-2xl mx-auto leading-relaxed">
            اكتشف مكتبة متجددة من الأفلام والمسلسلات تناسب الأطفال والعائلة والأفراد في{' '}
            <span className="font-latin font-bold text-white" dir="ltr">
              I CINEMA
            </span>
            ، أو ادخل فوراً في محادثات سريعة بين أشخاص مجهولين الهوية مع ترجمة
            تلقائية وتحديات تفاعلية في{' '}
            <span className="font-latin font-bold text-[#FACC15]" dir="ltr">
              I CHAT
            </span>
            .
          </p>
        </section>

        {/* Section 2: Two Borderless Floating Glass App Circles Below Hero Text (No Square Box, No Extra Center Circle) */}
        <section
          id="apps"
          className="scroll-mt-24 max-w-4xl mx-auto px-5 sm:px-8 pt-4 pb-14 sm:pb-16"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-12 sm:gap-20">
            {/* I CINEMA Floating Glass Circle with White Film Icon */}
            <div className="flex flex-col items-center text-center">
              <div className="glass-control w-16 h-16 rounded-full flex items-center justify-center border-[#C6140B]/60">
                <Film className="w-7 h-7 text-white shrink-0" />
              </div>
              <span
                className="font-logo-wide text-sm text-glass-white tracking-wider mt-3"
                dir="ltr"
              >
                I CINEMA
              </span>
              <p className="font-almarai text-xs sm:text-sm font-light text-slate-400 mt-1 max-w-[200px]">
                مكتبة شاملة للأطفال والعائلة والأفراد
              </p>
              <button
                type="button"
                onClick={navigateToApp}
                className="glass-control font-almarai mt-3.5 px-4 py-2 rounded-xl text-xs font-bold text-white border-[#C6140B]/60 hover:bg-[#C6140B] transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>تحميل التطبيق</span>
              </button>
            </div>

            {/* I CHAT Floating Glass Circle with Yellow MessageCircle Icon Only (No Written Name) */}
            <div className="flex flex-col items-center text-center">
              <div className="glass-control w-16 h-16 rounded-full flex items-center justify-center border-[#FACC15]/60">
                <MessageCircle className="w-7 h-7 text-[#FACC15] shrink-0" />
              </div>
              <p className="font-almarai text-xs sm:text-sm font-light text-slate-400 mt-3 max-w-[210px]">
                دردشة وتعارف برسائل مؤقتة وترجمة فورية
              </p>
              <a
                href="https://chat.i-cinema.live"
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="glass-control mt-3.5 px-4 py-2 rounded-xl font-latin text-xs font-bold text-[#FACC15] border-[#FACC15]/45 hover:bg-[#FACC15] hover:text-[#020F17] transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                <span>chat.i-cinema.live</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </section>

        {/* Section 3: Glassmorphic Service Showcase Cards (#101E29 Glass Boxes) */}
        <section
          id="showcase"
          className="scroll-mt-24 max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Card 1: I CINEMA (#101E29 Glass Surface) */}
            <article
              id="cinema-card"
              className="scroll-mt-24 glass-box flex flex-col rounded-2xl overflow-hidden"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
                {!cinemaImgError ? (
                  <img
                    src={CINEMA_SHOWCASE_IMG}
                    alt="تجربة المشاهدة العائلية في تطبيق I CINEMA"
                    referrerPolicy="no-referrer"
                    onError={() => setCinemaImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-black/30 p-6 text-center">
                    <Tv className="w-10 h-10 text-[#C6140B] mb-3" />
                    <span className="font-logo-wide text-sm text-white" dir="ltr">
                      I CINEMA
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 right-5 left-5 flex items-center justify-between gap-4">
                  <span className="font-logo-wide text-sm text-white" dir="ltr">
                    I CINEMA
                  </span>
                  <span className="text-xs font-medium text-white/90">
                    مكتبة شاملة · لجميع الفئات
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-almarai text-xl sm:text-2xl font-extrabold text-glass-white">
                    مكتبة شاملة تجمع الأفلام والمسلسلات لكل الفئات
                  </h2>
                  <p className="font-almarai mt-3 text-sm sm:text-base font-light text-slate-300 leading-relaxed">
                    استمتع بمحتوى متكامل يضم{' '}
                    <span className="font-bold text-white">
                      محتوى عائلي، فردي، للأطفال، وعام
                    </span>{' '}
                    في مكتبة واحدة منظمة. نوفر لك{' '}
                    <span className="font-bold text-white">تصفية المحتوى</span> بدقة
                    وسهولة لتناسب ذوق كل مشاهد وتجعل وقت العائلة والأطفال أكثر أماناً
                    ومتعة على جميع الشاشات.
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm text-white/85">
                    <ShieldCheck className="w-4 h-4 text-[#C6140B] shrink-0" />
                    <span>محتوى عائلي</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>للأطفال</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>فردي</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>محتوى عام</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>تصفية المحتوى</span>
                  </div>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={navigateToApp}
                    className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-white bg-[#C6140B] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-5 h-5 shrink-0" />
                    <span>تحميل تطبيق I CINEMA</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Card 2: I CHAT (Ultra-Transparent Borderless Glass) */}
            <article
              id="chat-card"
              className="scroll-mt-24 glass-box flex flex-col rounded-2xl overflow-hidden"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
                {!chatImgError ? (
                  <img
                    src={CHAT_SHOWCASE_IMG}
                    alt="واجهة الدردشة المباشرة في موقع chat.i-cinema.live"
                    referrerPolicy="no-referrer"
                    onError={() => setChatImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-black/30 p-6 text-center">
                    <MessageCircle className="w-10 h-10 text-[#FACC15] mb-3" />
                    <span className="font-latin text-sm font-bold text-[#FACC15]" dir="ltr">
                      chat.i-cinema.live
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 right-5 left-5 flex items-center justify-between gap-4">
                  <span className="font-logo-wide text-sm text-[#FACC15]" dir="ltr">
                    I CHAT
                  </span>
                  <span className="font-latin text-xs font-semibold text-white/90" dir="ltr">
                    chat.i-cinema.live
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-almarai text-xl sm:text-2xl font-extrabold text-glass-white">
                    تعارف مع أشخاص مجهولين الهوية وتحديات تفاعلية
                  </h2>
                  <p className="font-almarai mt-3 text-sm sm:text-base font-light text-slate-300 leading-relaxed">
                    منصة تعارف فورية تمنحك محادثات{' '}
                    <span className="font-bold text-[#FACC15]">برسائل مؤقتة</span> بين{' '}
                    <span className="font-bold text-white">أشخاص مجهولين الهوية</span>،
                    مع{' '}
                    <span className="font-bold text-[#FACC15]">
                      ترجمة تلقائية بين الأشخاص
                    </span>{' '}
                    وإمكانية{' '}
                    <span className="font-bold text-white">إضافة الأصدقاء</span>، إلى جانب{' '}
                    <span className="font-bold text-[#FACC15]">
                      ألعاب وتحديات ومهام مثل جمع الأعلام ومهام التفاعل والرسائل
                    </span>
                    .
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-white/85">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#FACC15] shrink-0" />
                      <span>ترجمة تلقائية بين الأشخاص</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-[#FACC15] shrink-0" />
                      <span>إمكانية إضافة الأصدقاء</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="w-4 h-4 text-[#FACC15] shrink-0" />
                      <span>ألعاب وتحديات ومهام جمع الأعلام</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-[#FACC15] shrink-0" />
                      <span>مهام التفاعل والرسائل المؤقتة</span>
                    </div>
                  </div>
                </div>

                <div className="mt-7">
                  <a
                    href="https://chat.i-cinema.live"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-[#020F17] bg-[#FACC15] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-[#FDE047] transition-all whitespace-nowrap"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    <span>ابدأ المحادثة الآن</span>
                    <ArrowUpLeft className="w-5 h-5 shrink-0" />
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Section 4: Upcoming Features (#101E29 Glass Boxes) */}
        <section
          id="upcoming"
          className="scroll-mt-24 max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="font-almarai text-xs font-bold text-[#FACC15] mb-2">
                التطوير المستمر
              </p>
              <h2 className="font-almarai text-2xl sm:text-3xl font-extrabold text-glass-white leading-snug [text-wrap:balance]">
                قريباً: غرف المشاهدة الجماعية والدردشة التفاعلية
              </h2>
              <p className="font-almarai mt-3 text-sm sm:text-base font-light text-slate-300 leading-relaxed">
                نوسع التجربة بإضافات جديدة تجمع الأهل والأصدقاء في وقت واحد بسهولة
                وتناغم.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="glass-box p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-[#C6140B] tabular-nums">01.</span>
                  <Users className="w-5 h-5 text-slate-300" />
                </div>
                <h3 className="font-almarai text-lg font-extrabold text-glass-white">
                  غرف المشاهدة الجماعية
                </h3>
                <p className="font-almarai mt-2 text-sm font-light text-slate-300 leading-relaxed">
                  شاهد أفلامك ومسلسلاتك مع العائلة أو الأصدقاء في اللحظة نفسها من أي
                  مكان.
                </p>
              </div>

              <div className="glass-box p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-[#FACC15] tabular-nums">02.</span>
                  <Sparkles className="w-5 h-5 text-slate-300" />
                </div>
                <h3 className="font-almarai text-lg font-extrabold text-glass-white">
                  غرف الدردشة والتفاعل
                </h3>
                <p className="font-almarai mt-2 text-sm font-light text-slate-300 leading-relaxed">
                  انضم إلى غرف دردشة جديدة مع تحديات تفاعلية ومهام يومية ممتعة.
                </p>
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Footer Horizontal Bar (#04151F Glass Surface) */}
      <footer id="social" className="scroll-mt-24 glass-bar relative z-10 border-t">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/10">
            <div>
              <p className="font-logo-wide text-base text-white" dir="ltr">
                I CINEMA · I CHAT
              </p>
              <p className="font-almarai mt-2 text-sm font-light text-slate-400 max-w-md">
                تواصل معنا وتابع آخر التحديثات والإضافات الجديدة عبر الحسابات الرسمية.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-control inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-white hover:bg-white/10 transition-all whitespace-nowrap shrink-0"
                >
                  <span className="text-[#FACC15] shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p className="tabular-nums">
              © 2026 I CINEMA &amp; I CHAT · جميع الحقوق محفوظة
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={navigateToApp}
                className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                تحميل I CINEMA
              </button>
              <span aria-hidden="true">·</span>
              <a
                href="https://chat.i-cinema.live"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FACC15] transition-colors whitespace-nowrap"
              >
                chat.i-cinema.live
              </a>
            </div>
          </div>
        </div>
      </footer>

      <SideDrawer
        isOpen={drawerOpen}
        activeSection={route.mode === 'home' ? activeSection : ''}
        onClose={() => setDrawerOpen(false)}
        onOpenDownload={navigateToApp}
        onNavigateSection={scrollToSection}
      />
    </div>
  );
}
