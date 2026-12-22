/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowUpLeft,
  Download,
  Film,
  Lock,
  Menu,
  MessageCircle,
  Send,
  ShieldCheck,
  Tv,
  Users,
} from 'lucide-react';
import {
  BrandServiceKey,
  ICMonogramEmblem,
  InteractiveBrandHeader,
} from './components/BrandMark';
import { SideDrawer } from './components/SideDrawer';
import { DownloadModal } from './components/DownloadModal';

const CINEMA_SHOWCASE_IMG = '/src/assets/images/showcase_i_cinema_1797924212475.jpg';
const CHAT_SHOWCASE_IMG = '/src/assets/images/showcase_i_chat_1797924212773.jpg';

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
    <div className="relative min-h-screen w-full bg-[#080A12] text-[#F8FAFC] selection:bg-orange-500/30 selection:text-white">
      {/* Living calm ambient background (Charcoal + Deep Indigo + Subtle Warm Red-Orange) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-32 -right-24 w-[620px] h-[620px] rounded-full blur-[130px] animate-ambient-one"
          style={{
            background:
              'radial-gradient(circle, rgba(49,46,129,0.55) 0%, rgba(17,24,39,0) 72%)',
          }}
        />
        <div
          className="absolute top-[28%] -left-28 w-[540px] h-[540px] rounded-full blur-[140px] animate-ambient-two"
          style={{
            background:
              'radial-gradient(circle, rgba(234,88,12,0.22) 0%, rgba(185,28,28,0.12) 45%, rgba(8,10,18,0) 75%)',
          }}
        />
        <div
          className="absolute bottom-[-120px] right-[20%] w-[580px] h-[480px] rounded-full blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(67,56,202,0.26) 0%, rgba(8,10,18,0) 72%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />
      </div>

      {/* Top Navigation Bar (RTL: Right = Interactive Brand I, Center = Links, Left = Quick Drawer Trigger) */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080A12]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
          {/* Right Zone: Stationary slanted dotted I + dynamic product reveal */}
          <InteractiveBrandHeader onSelectService={handleBrandHeaderSelect} />

          {/* Center Zone: Clean single-line navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-7 text-sm font-normal text-white/70"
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
              التطبيقات
            </a>
            <a
              href="#showcase"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1"
            >
              المزايا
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

          {/* Left Zone: Sidebar Drawer Trigger Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح القائمة الجانبية"
              aria-expanded={drawerOpen}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] hover:border-white/25 text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70"
            >
              <Menu className="w-4 h-4 text-orange-400 shrink-0" />
              <span>القائمة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Section 1: Calm Corporate Welcoming Hero */}
        <section
          id="hero"
          className="max-w-5xl mx-auto px-5 sm:px-8 pt-16 pb-20 sm:pt-24 sm:pb-24 text-center"
        >
          <p className="text-xs sm:text-sm font-light text-white/60 tracking-wide mb-5">
            <span className="font-brand text-orange-400/90" dir="ltr">
              I CINEMA
            </span>
            <span className="mx-2.5 text-white/30" aria-hidden="true">
              ·
            </span>
            <span className="font-brand text-indigo-300/90" dir="ltr">
              I CHAT
            </span>
            <span className="mx-2.5 text-white/30" aria-hidden="true">
              ·
            </span>
            <span>عالم واحد يجمع العائلة والخصوصية</span>
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-white leading-[1.22] tracking-tight max-w-4xl mx-auto [text-wrap:balance]">
            مشاهدة عائلية ممتعة، وتواصل سري برسائل مؤقتة في مكان واحد
          </h1>

          <p className="mt-6 text-base sm:text-lg font-light text-white/70 max-w-2xl mx-auto leading-relaxed">
            صممنا منظومة متكاملة تمنحك راحة البال؛ مكتبة غنية بالأفلام والمسلسلات مع
            فلتر خاص لحماية الأطفال والعائلة عبر{' '}
            <span className="font-bold text-white" dir="ltr">
              I CINEMA
            </span>
            ، إلى جانب مساحة تعارف سريعة وسرية بين شخصين غريبين عبر{' '}
            <span className="font-bold text-white" dir="ltr">
              I CHAT
            </span>{' '}
            تختفي رسائلها تلقائياً دون أثر.
          </p>

          {/* Primary Actions */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setDownloadModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-white bg-gradient-to-l from-[#E8482C] to-[#F97316] shadow-[0_12px_35px_-10px_rgba(239,68,68,0.55)] hover:brightness-110 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تحميل تطبيق I CINEMA</span>
            </button>

            <a
              href="https://chat.i-cinema.live"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-slate-100 bg-[#12172E]/80 border border-indigo-400/25 hover:bg-indigo-950/90 hover:border-indigo-300/45 transition-all whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 text-indigo-300 shrink-0" />
              <span>فتح منصة I CHAT</span>
              <ArrowUpLeft className="w-4 h-4 text-white/60 shrink-0" />
            </a>
          </div>
        </section>

        {/* Section 2: Circular Services + Central Ethnocentric IC Emblem */}
        <section
          id="apps"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/[0.07]"
        >
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              تطبيقان متكاملان بشعار وهوية واحدة
            </h2>
            <p className="mt-3 text-sm sm:text-base font-light text-slate-300/80">
              اختر الخدمة التي تناسب وقتك الآن، سواء كنت تبحث عن سهرة عائلية آمنة أو
              دردشة هادئة ومؤقتة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-8 items-center">
            {/* Circle 1: I CINEMA */}
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-orange-400/35 transition-colors">
              <div
                dir="ltr"
                className="w-36 h-36 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center bg-gradient-to-b from-[#171222] to-[#0B0D18] border border-orange-500/30 shadow-[0_16px_45px_-16px_rgba(239,68,68,0.45)] mb-6"
              >
                <Film className="w-6 h-6 text-orange-400 mb-2" />
                <span
                  className="font-brand text-sm sm:text-base font-extrabold tracking-wider"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, #FFFFFF 0%, #FDBA74 60%, #EF4444 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  I CINEMA
                </span>
              </div>

              <h3 className="text-lg font-bold text-white">مكتبة السينما العائلية</h3>
              <p className="mt-2 text-sm font-light text-white/65 leading-relaxed max-w-xs">
                أفلام ومسلسلات متنوعة مع فلتر تصفية مخصص للأطفال والعائلة، وغرف
                مشاهدة جماعية قريباً.
              </p>

              <button
                type="button"
                onClick={() => setDownloadModalOpen(true)}
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-l from-[#E8482C] to-[#F97316] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>تحميل التطبيق</span>
              </button>
            </div>

            {/* Center Circle: Custom Ethnocentric IC Monogram */}
            <div className="flex flex-col items-center text-center py-4">
              <ICMonogramEmblem />
              <p className="mt-5 font-brand text-xs tracking-widest text-white/55" dir="ltr">
                IC · OFFICIAL MARK
              </p>
              <p className="mt-2 text-sm font-light text-slate-300/80 max-w-[230px] leading-relaxed">
                شعار يجمع بين الترفيه السينمائي الهادئ والتواصل السري الآمن.
              </p>
            </div>

            {/* Circle 2: I CHAT */}
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-indigo-400/35 transition-colors">
              <div
                dir="ltr"
                className="w-36 h-36 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center bg-gradient-to-b from-[#131936] to-[#0B0D18] border border-indigo-400/30 shadow-[0_16px_45px_-16px_rgba(99,102,241,0.45)] mb-6"
              >
                <MessageCircle className="w-6 h-6 text-indigo-300 mb-2" />
                <span
                  className="font-brand text-sm sm:text-base font-extrabold tracking-wider"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, #FFFFFF 0%, #C7D2FE 60%, #818CF8 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  I CHAT
                </span>
              </div>

              <h3 className="text-lg font-bold text-white">دردشة تعارف مؤقتة</h3>
              <p className="mt-2 text-sm font-light text-white/65 leading-relaxed max-w-xs">
                محادثات سرية ومباشرة بين شخصين برسائل مؤقتة لا تبقى محفوظة، عبر
                نطاق الويب السريع.
              </p>

              <a
                href="https://chat.i-cinema.live"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-950/90 border border-indigo-400/35 hover:bg-indigo-900/80 transition-all whitespace-nowrap shrink-0"
              >
                <span>الذهاب إلى الدومين</span>
                <ArrowUpLeft className="w-4 h-4 text-indigo-300 shrink-0" />
              </a>
            </div>
          </div>
        </section>

        {/* Section 3: Two Visual Showcase Cards with Descriptive Prose */}
        <section
          id="showcase"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/[0.07]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Showcase 1: I CINEMA */}
            <article
              id="cinema-card"
              className="flex flex-col rounded-2xl overflow-hidden bg-[#0D1120]/85 border border-white/10"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#12162A]">
                {!cinemaImgError ? (
                  <img
                    src={CINEMA_SHOWCASE_IMG}
                    alt="تجربة المشاهدة العائلية في تطبيق I CINEMA"
                    referrerPolicy="no-referrer"
                    onError={() => setCinemaImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1A1325] via-[#101426] to-[#080A12] p-6 text-center">
                    <Tv className="w-10 h-10 text-orange-400 mb-3" />
                    <span className="font-brand text-sm text-white" dir="ltr">
                      I CINEMA
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0D1120] via-black/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 right-5 left-5 flex items-center justify-between gap-4">
                  <span className="font-brand text-sm font-bold text-white" dir="ltr">
                    I CINEMA
                  </span>
                  <span className="text-xs font-light text-white/75">
                    مكتبة شاملة · فلتر عائلي
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    مكتبة أفلام ومسلسلات مصممة لراحة العائلة
                  </h3>
                  <p className="mt-3 text-sm sm:text-base font-light text-white/70 leading-relaxed">
                    يوفر تطبيق{' '}
                    <span className="font-bold text-white" dir="ltr">
                      I CINEMA
                    </span>{' '}
                    تشكيلة واسعة ومتجددة من الأعمال العالمية والعربية بجودة عالية، مع
                    أدوات تصفية ذكية تتيح تفعيل الوضع العائلي أو وضع الأطفال لإخفاء أي
                    محتوى غير مناسب تلقائياً، لتستمتع العائلة بالمشاهدة بأمان وهدوء.
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-slate-300/80">
                    <ShieldCheck className="w-4 h-4 text-orange-400 shrink-0" />
                    <span>تصفية تلقائية لمحتوى الأطفال والعائلة</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDownloadModalOpen(true)}
                    className="text-xs sm:text-sm font-bold text-orange-400 hover:text-orange-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    عرض خيارات التحميل
                  </button>
                </div>
              </div>
            </article>

            {/* Showcase 2: I CHAT */}
            <article
              id="chat-card"
              className="flex flex-col rounded-2xl overflow-hidden bg-[#0D1120]/85 border border-white/10"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#12162A]">
                {!chatImgError ? (
                  <img
                    src={CHAT_SHOWCASE_IMG}
                    alt="تجربة الدردشة المؤقتة والسرية في منصة I CHAT"
                    referrerPolicy="no-referrer"
                    onError={() => setChatImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#131B38] via-[#0F1324] to-[#080A12] p-6 text-center">
                    <Lock className="w-10 h-10 text-indigo-300 mb-3" />
                    <span className="font-brand text-sm text-white" dir="ltr">
                      I CHAT
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0D1120] via-black/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 right-5 left-5 flex items-center justify-between gap-4">
                  <span className="font-brand text-sm font-bold text-white" dir="ltr">
                    I CHAT
                  </span>
                  <span className="text-xs font-light text-white/75" dir="ltr">
                    chat.i-cinema.live
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    تعارف عفوي برسائل مؤقتة تحفظ سريتك
                  </h3>
                  <p className="mt-3 text-sm sm:text-base font-light text-white/70 leading-relaxed">
                    تمنحك منصة{' '}
                    <span className="font-bold text-white" dir="ltr">
                      I CHAT
                    </span>{' '}
                    فرصة التعرف والتحدث مع أشخاص جدد بخصوصية عالية، حيث تعتمد المحادثات
                    على رسائل مؤقتة وسرية بين الطرفين دون تكديس سجلات أو تعقيد، وبواجهة
                    سريعة تعمل مباشرة من المتصفح على{' '}
                    <span className="text-indigo-300" dir="ltr">
                      chat.i-cinema.live
                    </span>
                    .
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-slate-300/80">
                    <Lock className="w-4 h-4 text-indigo-300 shrink-0" />
                    <span>جلسات ثنائية سرية برسائل مؤقتة</span>
                  </div>
                  <a
                    href="https://chat.i-cinema.live"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-bold text-indigo-300 hover:text-indigo-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    ابدأ المحادثة الآن
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Section 4: Upcoming Features (Watch Parties & Chat Rooms) */}
        <section
          id="upcoming"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/[0.07]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-orange-400 mb-2">التطوير المستمر</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug [text-wrap:balance]">
                قريباً في المنظومة: تجربة مشاهدة وتواصل جماعي
              </h2>
              <p className="mt-3 text-sm sm:text-base font-light text-white/65 leading-relaxed">
                نعمل على إضافة ميزات جديدة تربط متعة السينما مع التفاعل الاجتماعي الهادئ
                في بيئة آمنة ومنظمة.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-white/[0.025] border border-white/[0.08]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-orange-400 tabular-nums">01.</span>
                  <Users className="w-5 h-5 text-white/60" />
                </div>
                <h3 className="text-lg font-bold text-white">غرف المشاهدة الجماعية</h3>
                <p className="mt-2 text-sm font-light text-white/65 leading-relaxed">
                  أنشئ غرفة خاصة لمشاهدة فيلمك أو مسلسلك المفضل في الوقت نفسه مع
                  أصدقائك أو عائلتك أينما كانوا.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.025] border border-white/[0.08]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-indigo-300 tabular-nums">02.</span>
                  <MessageCircle className="w-5 h-5 text-white/60" />
                </div>
                <h3 className="text-lg font-bold text-white">غرف الدردشة الموضوعية</h3>
                <p className="mt-2 text-sm font-light text-white/65 leading-relaxed">
                  مساحات حوارية سريعة ومرتبطة باهتمامات السينما والنقاشات اليومية مع
                  الحفاظ على سلاسة الاستخدام والخصوصية.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Social Accounts & Quiet Copyright Footer */}
      <footer
        id="social"
        className="relative z-10 border-t border-white/[0.08] bg-[#06080F]/90"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/[0.07]">
            <div>
              <p className="font-brand text-base font-bold text-white" dir="ltr">
                I CINEMA · I CHAT
              </p>
              <p className="mt-2 text-sm font-light text-white/60 max-w-md">
                تابع آخر التحديثات والإصدارات وروابط الدعم الرسمية لمنصتي السينما والدردشة.
              </p>
            </div>

            {/* Social Media Accounts Strip */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://chat.i-cinema.live"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-indigo-400/40 hover:bg-indigo-950/50 text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-indigo-300 shrink-0" />
                <span>بوابة الشات</span>
              </a>

              <a
                href="https://t.me"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="حساب تيليجرام"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 hover:bg-white/[0.08] text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4 text-orange-400 shrink-0" />
                <span>تيليجرام</span>
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="حساب إنستغرام"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 hover:bg-white/[0.08] text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <svg
                  className="w-4 h-4 text-orange-400 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>إنستغرام</span>
              </a>

              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="حساب منصة X"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 hover:bg-white/[0.08] text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <svg
                  className="w-4 h-4 text-slate-300 shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>منصة X</span>
              </a>
            </div>
          </div>

          {/* Copyright Row */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-light text-white/50">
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
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                I CHAT
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Left Quick-Action Sidebar Drawer */}
      <SideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpenDownload={() => setDownloadModalOpen(true)}
        onNavigateSection={scrollToSection}
      />

      {/* Platform Download Modal for I CINEMA */}
      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />
    </div>
  );
}
