import React, { useEffect } from 'react';
import {
  Download,
  Film,
  Home,
  MessageCircle,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { SlantedDottedI } from './BrandMark';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDownload: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  onOpenDownload,
  onNavigateSection,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLinkClick = (sectionId: string) => {
    onClose();
    onNavigateSection(sectionId);
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Left slide-out panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="القائمة السريعة"
        className={`absolute top-0 left-0 h-full w-80 max-w-[85vw] bg-[#0B0E1A] border-r border-white/10 shadow-2xl flex flex-col justify-between p-6 transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <div className="flex items-center gap-2.5" dir="ltr">
              <SlantedDottedI size="sm" />
              <span className="font-brand text-sm font-bold text-white tracking-wider">
                IC ECOSYSTEM
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
              className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Navigation Links */}
          <nav className="mt-6 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleLinkClick('hero')}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors text-right cursor-pointer"
            >
              <Home className="w-4 h-4 text-orange-400 shrink-0" />
              <span>الرئيسية</span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('apps')}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors text-right cursor-pointer"
            >
              <Film className="w-4 h-4 text-orange-400 shrink-0" />
              <span>تطبيقاتنا: I CINEMA و I CHAT</span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('showcase')}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors text-right cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>تفاصيل الخدمات والخصوصية</span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('upcoming')}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors text-right cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>الإضافات القادمة (غرف المشاهدة)</span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('social')}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.06] transition-colors text-right cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-slate-400 shrink-0" />
              <span>حسابات التواصل</span>
            </button>
          </nav>
        </div>

        {/* Quick Actions */}
        <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDownload();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-bold text-white bg-gradient-to-l from-[#E8482C] to-[#F97316] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>تحميل تطبيق I CINEMA</span>
          </button>

          <a
            href="https://chat.i-cinema.live"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-bold text-slate-100 bg-indigo-950/80 border border-indigo-400/30 hover:bg-indigo-900/70 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0 text-indigo-300" />
            <span>الدخول إلى I CHAT</span>
          </a>
        </div>
      </aside>
    </div>
  );
};
