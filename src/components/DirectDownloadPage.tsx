import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Film,
  ShieldCheck,
  Smartphone,
  Tv,
} from 'lucide-react';

interface DirectDownloadPageProps {
  onBackHome: () => void;
}

const DIRECT_DOWNLOAD_URL = 'https://i-cinema.live/app#download';

export const DirectDownloadPage: React.FC<DirectDownloadPageProps> = ({
  onBackHome,
}) => {
  const [downloadStarted, setDownloadStarted] = useState(false);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-8 pt-6 pb-20">
      <div className="flex items-center justify-between mb-7">
        <button
          type="button"
          onClick={onBackHome}
          className="glass-control font-almarai inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 text-[#FACC15] shrink-0" />
          <span>العودة إلى الرئيسية</span>
        </button>

        <span className="font-logo-wide text-xs sm:text-sm text-glass-white" dir="ltr">
          I CINEMA APP
        </span>
      </div>

      <article className="glass-box rounded-2xl p-7 sm:p-12 text-center">
        <div className="glass-control w-20 h-20 rounded-full mx-auto flex items-center justify-center border-[#C6140B]/70 mb-6">
          <Film className="w-9 h-9 text-white shrink-0" />
        </div>

        <p className="font-logo-wide text-xs sm:text-sm text-[#FACC15] tracking-wider" dir="ltr">
          I CINEMA
        </p>

        <h1 className="font-almarai mt-4 text-2xl sm:text-4xl font-extrabold text-glass-white leading-snug max-w-3xl mx-auto [text-wrap:balance]">
          شاهد أحدث الأفلام والمسلسلات بجودة سينمائية فائقة على تطبيق السينما (I CINEMA)
        </h1>

        <p className="font-almarai mt-4 text-sm sm:text-base font-light text-slate-300 max-w-2xl mx-auto leading-relaxed">
          استمتع بمكتبة متكاملة تضم محتوى عائلياً وللأطفال وفردياً وعاماً مع
          تصفية دقيقة للمحتوى وتجربة مشاهدة سريعة على الهاتف والشاشة.
        </p>

        {/* Unboxed Platform Summary Row */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm font-almarai text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Tv className="w-4 h-4 text-[#C6140B] shrink-0" />
            <span>جودة سينمائية فائقة</span>
          </span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>تصفية المحتوى لكل الفئات</span>
          </span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-white shrink-0" />
            <span>تثبيت سريع ومباشر</span>
          </span>
        </div>

        {/* Single Prominent Direct Download Button */}
        <div className="mt-9 max-w-sm mx-auto">
          <a
            href={DIRECT_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setDownloadStarted(true)}
            className="font-almarai w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base sm:text-lg font-extrabold text-white bg-[#C6140B] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 transition-all whitespace-nowrap"
          >
            <Download className="w-5 h-5 shrink-0" />
            <span>تحميل مباشر الآن</span>
          </a>
        </div>

        {downloadStarted && (
          <div className="mt-5 max-w-md mx-auto p-3.5 rounded-xl bg-[#04151F]/80 border border-white/12 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-almarai text-slate-200">
            <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>تم فتح رابط التحميل المباشر لتطبيق I CINEMA</span>
          </div>
        )}
      </article>
    </section>
  );
};
