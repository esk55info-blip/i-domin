import React, { useEffect } from 'react';
import {
  Download,
  Film,
  Home,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { StraightRedI } from './BrandMark';
import { SOCIAL_LINKS } from './SocialLinks';

interface SideDrawerProps {
  isOpen: boolean;
  activeSection?: string;
  onClose: () => void;
  onOpenDownload: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  activeSection = 'hero',
  onClose,
  onOpenDownload,
  onNavigateSection,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleLinkClick = (sectionId: string) => {
    onClose();
    onNavigateSection(sectionId);
  };

  const navItems = [
    {
      id: 'hero',
      label: 'الرئيسية',
      icon: <Home className="w-4 h-4 text-[#C6140B] shrink-0" />,
    },
    {
      id: 'apps',
      label: 'I CINEMA و I CHAT',
      icon: <Film className="w-4 h-4 text-white shrink-0" />,
    },
    {
      id: 'showcase',
      label: 'تفاصيل المكتبة والشات',
      icon: <MessageCircle className="w-4 h-4 text-[#FACC15] shrink-0" />,
    },
    {
      id: 'upcoming',
      label: 'المميزات القادمة',
      icon: <Sparkles className="w-4 h-4 text-slate-300 shrink-0" />,
    },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="القائمة الجانبية"
        className={`glass-box absolute top-0 left-0 h-full w-80 max-w-[86vw] rounded-none border-y-0 border-l-0 flex flex-col justify-between p-6 transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="flex items-center justify-between pb-5 border-b border-white/12">
            <div className="flex items-center gap-3" dir="ltr">
              <StraightRedI size="sm" />
              <span className="font-logo-wide text-xs text-glass-white uppercase">
                PLATFORM
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
              className="glass-control w-10 h-10 rounded-lg text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-5 flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`font-almarai w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors text-right cursor-pointer ${
                    isActive
                      ? 'bg-white/[0.09] text-white font-bold'
                      : 'text-slate-300 font-light hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-5 pt-5 border-t border-white/12 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDownload();
              }}
              className="font-almarai w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-[#C6140B] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تحميل تطبيق I CINEMA</span>
            </button>

            <a
              href="https://chat.i-cinema.live"
              target="_blank"
              rel="noopener noreferrer"
              className="font-almarai w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-[#020F17] bg-[#FACC15] hover:bg-[#FDE047] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>ابدأ المحادثة في I CHAT</span>
            </a>
          </div>
        </div>

        {/* Isolated Social Accounts at Bottom */}
        <div className="pt-5 mt-5 border-t border-white/12">
          <p className="font-almarai text-xs font-light text-slate-400 mb-3">
            حسابات التواصل الاجتماعي
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-control font-almarai flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-light text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors whitespace-nowrap"
              >
                <span className="text-[#FACC15] shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </a>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
