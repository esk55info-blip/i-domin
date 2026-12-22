/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowUpLeft,
  Download,
  ExternalLink,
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
  AnimatedYellowWhiteChatEmblem,
  BrandServiceKey,
  InteractiveBrandHeader,
  StraightRedI,
} from './components/BrandMark';
import { SideDrawer } from './components/SideDrawer';
import { DownloadModal } from './components/DownloadModal';
import { CompactSocialIcons, SOCIAL_LINKS } from './components/SocialLinks';

const CINEMA_SHOWCASE_IMG = '/src/assets/images/showcase_i_cinema_1797924212475.jpg';
const CHAT_SHOWCASE_IMG = '/src/assets/images/showcase_i_chat_live_1797930506493.jpg';

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [cinemaImgError, setCinemaImgError] = useState(false);
  const [chatImgError, setChatImgError] = useState(false);

  const scrollToSection = (sectionId: string) => {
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
      {/* Subtle Calm Glass Depth Layer (Zero Neon, Preserving Pure #020F17 Tone) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-40 right-[-6%] w-[560px] h-[560px] rounded-full blur-[150px] opacity-35"
          style={{
            background: 'radial-gradient(circle, #101E29 0%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[-120px] left-[-6%] w-[520px] h-[520px] rounded-full blur-[150px] opacity-30"
          style={{
            background: 'radial-gradient(circle, #04151F 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Top Navigation Bar (#04151F Glass Surface): Right Edge = Tall Straight Glassy I, Left Edge = 3 Clean Lines Only */}
      <header className="glass-bar sticky top-0 z-40 border-b">
        <div className="w-full px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Far Right (RTL start): Tall Straight #C6140B I + Dual-Line 3s/2s Reveal */}
          <InteractiveBrandHeader onSelectService={handleBrandHeaderSelect} />

          {/* Center Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-7 text-sm font-normal text-white/75"
          >
            <a
              href="#hero"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1"
            >
              الرئيسية
            </a>
            <a
              href="#apps"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1"
            >
              الشعارات
            </a>
            <a
              href="#showcase"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1"
            >
              المكتبة والشات
            </a>
            <a
              href="#upcoming"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1"
            >
              قريباً
            </a>
            <a
              href="#social"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1"
            >
              التواصل
            </a>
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
        {/* Compact Icon-Only Upper Social Strip */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-7 flex justify-center">
          <CompactSocialIcons />
        </div>

        {/* Hero Section */}
        <section
          id="hero"
          className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-16 sm:pt-12 sm:pb-24 text-center"
        >
          <p className="font-latin text-xs sm:text-sm font-semibold tracking-wide text-white/75">
            <span className="text-white">I CINEMA</span>
            <span className="mx-2.5 text-white/35" aria-hidden="true">
              ·
            </span>
            <span className="text-[#FACC15]">I CHAT</span>
          </p>

          <p className="mt-4 mb-8 font-arabic-display text-sm sm:text-base font-medium text-white/90">
            عالم واحد يجمع العائلة
          </p>

          <h1 className="font-arabic-display text-3xl sm:text-5xl lg:text-[3.4rem] font-bold text-glass-white leading-[1.24] tracking-tight max-w-4xl mx-auto [text-wrap:balance]">
            ترفيه سينمائي شامل لكل الفئات، وتعارف عفوي برسائل مؤقتة
          </h1>

          <p className="font-arabic-body mt-6 text-base sm:text-lg font-normal text-white/75 max-w-2xl mx-auto leading-relaxed">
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

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setDownloadModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-white bg-[#C6140B] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تحميل تطبيق I CINEMA</span>
            </button>

            <a
              href="https://chat.i-cinema.live"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-[#020F17] bg-[#FACC15] hover:bg-[#FDE047] transition-all whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>الدخول إلى I CHAT</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </section>

        {/* Section 2: Open Brand Strip (#04151F Divider Bar Accent, Center Straight #C6140B I, Animated Yellow/White Chat Mark) */}
        <section
          id="apps"
          className="border-t border-white/10 bg-[#04151F]/55 backdrop-blur-md"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-10 items-center">
              {/* Right: I CINEMA Frameless */}
              <div className="flex flex-col items-center md:items-start text-center md:text-right">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C6140B]" aria-hidden="true" />
                  <span
                    className="font-logo-wide text-lg sm:text-xl text-white tracking-wider"
                    dir="ltr"
                  >
                    I CINEMA
                  </span>
                </div>
                <p className="font-arabic-body text-sm sm:text-base text-white/75 leading-relaxed max-w-xs">
                  مكتبة شاملة من الأفلام والمسلسلات تلائم الأطفال والعائلة والأفراد في
                  تجربة مشاهدة هادئة ومريحة.
                </p>
                <div className="mt-5 h-[2px] w-24 bg-gradient-to-l from-[#C6140B] via-white/70 to-transparent" />
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="glass-control mt-6 inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold text-white hover:border-[#C6140B] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#C6140B] shrink-0" />
                  <span>تحميل التطبيق</span>
                </button>
              </div>

              {/* Center: Enlarged Standalone Straight #C6140B I inside #101E29 Glass Circle */}
              <div className="flex flex-col items-center justify-center text-center py-4">
                <div className="glass-box w-36 h-36 sm:w-44 sm:h-44 rounded-full flex items-center justify-center">
                  <StraightRedI size="xl" />
                </div>
                <p className="mt-5 font-arabic-body text-xs sm:text-sm text-white/65 max-w-[220px]">
                  بوابة موحدة تجمع الترفيه السينمائي والتواصل الفوري
                </p>
              </div>

              {/* Left: Enlarged Animated Yellow + White Chat Emblem ONLY (No Written Name) + Domain Display */}
              <div className="flex flex-col items-center md:items-end text-center md:text-left">
                <AnimatedYellowWhiteChatEmblem />
                <p className="mt-5 font-arabic-body text-sm text-white/75 max-w-xs md:text-left">
                  دردشة وتعارف مباشر برسائل مؤقتة وترجمة فورية وتحديات ممتعة
                </p>
                <a
                  href="https://chat.i-cinema.live"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="glass-control mt-5 inline-flex items-center gap-2.5 px-5 py-3 rounded-xl font-latin text-sm font-bold text-[#FACC15] hover:bg-[#FACC15] hover:text-[#020F17] transition-all whitespace-nowrap shrink-0"
                >
                  <span>chat.i-cinema.live</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Glassmorphic Service Showcase Cards (#101E29 Glass Boxes) */}
        <section
          id="showcase"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Card 1: I CINEMA (#101E29 Glass Surface) */}
            <article
              id="cinema-card"
              className="glass-box flex flex-col rounded-2xl overflow-hidden"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#04151F]">
                {!cinemaImgError ? (
                  <img
                    src={CINEMA_SHOWCASE_IMG}
                    alt="تجربة المشاهدة العائلية في تطبيق I CINEMA"
                    referrerPolicy="no-referrer"
                    onError={() => setCinemaImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#101E29] p-6 text-center">
                    <Tv className="w-10 h-10 text-[#C6140B] mb-3" />
                    <span className="font-logo-wide text-sm text-white" dir="ltr">
                      I CINEMA
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#101E29] via-black/20 to-transparent"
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
                  <h2 className="font-arabic-display text-xl sm:text-2xl font-bold text-glass-white">
                    مكتبة شاملة تجمع الأفلام والمسلسلات لكل الفئات
                  </h2>
                  <p className="font-arabic-body mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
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
                    onClick={() => setDownloadModalOpen(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-white bg-[#C6140B] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>تحميل تطبيق I CINEMA</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Card 2: I CHAT (#101E29 Glass Surface with Yellow & White Identity) */}
            <article
              id="chat-card"
              className="glass-box flex flex-col rounded-2xl overflow-hidden border-yellow-400/25"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#04151F]">
                {!chatImgError ? (
                  <img
                    src={CHAT_SHOWCASE_IMG}
                    alt="واجهة الدردشة المباشرة في موقع chat.i-cinema.live"
                    referrerPolicy="no-referrer"
                    onError={() => setChatImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#101E29] p-6 text-center">
                    <MessageCircle className="w-10 h-10 text-[#FACC15] mb-3" />
                    <span className="font-latin text-sm font-bold text-[#FACC15]" dir="ltr">
                      chat.i-cinema.live
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#101E29] via-black/15 to-transparent"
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
                  <h2 className="font-arabic-display text-xl sm:text-2xl font-bold text-glass-white">
                    تعارف مع أشخاص مجهولين الهوية وتحديات تفاعلية
                  </h2>
                  <p className="font-arabic-body mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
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
                    className="w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-[#020F17] bg-[#FACC15] hover:bg-[#FDE047] transition-all whitespace-nowrap"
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
          className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold text-[#FACC15] mb-2">التطوير المستمر</p>
              <h2 className="font-arabic-display text-2xl sm:text-3xl font-bold text-glass-white leading-snug [text-wrap:balance]">
                قريباً: غرف المشاهدة الجماعية والدردشة التفاعلية
              </h2>
              <p className="font-arabic-body mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
                نوسع التجربة بإضافات جديدة تجمع الأهل والأصدقاء في وقت واحد بسهولة
                وتناغم.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="glass-box p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-[#C6140B] tabular-nums">01.</span>
                  <Users className="w-5 h-5 text-white/75" />
                </div>
                <h3 className="font-arabic-display text-lg font-bold text-white">
                  غرف المشاهدة الجماعية
                </h3>
                <p className="font-arabic-body mt-2 text-sm text-white/75 leading-relaxed">
                  شاهد أفلامك ومسلسلاتك مع العائلة أو الأصدقاء في اللحظة نفسها من أي
                  مكان.
                </p>
              </div>

              <div className="glass-box p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-[#FACC15] tabular-nums">02.</span>
                  <Sparkles className="w-5 h-5 text-white/75" />
                </div>
                <h3 className="font-arabic-display text-lg font-bold text-white">
                  غرف الدردشة والتفاعل
                </h3>
                <p className="font-arabic-body mt-2 text-sm text-white/75 leading-relaxed">
                  انضم إلى غرف دردشة جديدة مع تحديات تفاعلية ومهام يومية ممتعة.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Horizontal Bar (#04151F Glass Surface) */}
      <footer id="social" className="glass-bar relative z-10 border-t">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/10">
            <div>
              <p className="font-logo-wide text-base text-white" dir="ltr">
                I CINEMA · I CHAT
              </p>
              <p className="font-arabic-body mt-2 text-sm text-white/70 max-w-md">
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
                onClick={() => setDownloadModalOpen(true)}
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
        onClose={() => setDrawerOpen(false)}
        onOpenDownload={() => setDownloadModalOpen(true)}
        onNavigateSection={scrollToSection}
      />

      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />
    </div>
  );
}
