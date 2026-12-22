import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Smartphone, TabletSmartphone, X } from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PlatformId = 'apk' | 'play' | 'ios';

const PLATFORMS: {
  id: PlatformId;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'apk',
    title: 'نسخة Android المباشرة (APK)',
    subtitle: 'تثبيت مباشر وسريع لجميع هواتف وأجهزة Android',
    meta: 'الإصدار 2.4 · 42 MB',
    href: 'https://i-cinema.live',
    icon: <Smartphone className="w-5 h-5 text-orange-400" />,
  },
  {
    id: 'play',
    title: 'متجر Google Play',
    subtitle: 'تحديثات تلقائية ومزامنة عبر الحساب',
    meta: 'Android 9.0 فأحدث',
    href: 'https://i-cinema.live',
    icon: <Download className="w-5 h-5 text-indigo-300" />,
  },
  {
    id: 'ios',
    title: 'أجهزة iPhone و iPad (iOS)',
    subtitle: 'متوفر عبر App Store وتجربة الويب التفاعلية',
    meta: 'iOS 15.0 فأحدث',
    href: 'https://i-cinema.live',
    icon: <TabletSmartphone className="w-5 h-5 text-slate-200" />,
  },
];

export const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onClose }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedPlatform(null);
      setCopied(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText('https://i-cinema.live');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[#0D1020] border border-white/12 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <p className="font-brand text-xs text-orange-400 tracking-wider mb-1.5" dir="ltr">
              I CINEMA
            </p>
            <h2 id="download-modal-title" className="text-xl sm:text-2xl font-bold text-white">
              تحميل تطبيق I CINEMA
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              اختر نظام جهازك للوصول إلى المكتبة العائلية للأفلام والمسلسلات.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التحميل"
            className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {PLATFORMS.map((platform) => {
            const isSelected = selectedPlatform === platform.id;
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => setSelectedPlatform(platform.id)}
                className={`w-full flex items-center justify-between gap-4 p-4 rounded-xl border text-right transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-950/70 border-orange-400/60'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#090C18] border border-white/10 flex items-center justify-center shrink-0">
                    {platform.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white">{platform.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5 truncate">
                      {platform.subtitle}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-slate-400 tabular-nums shrink-0">
                  {platform.meta}
                </span>
              </button>
            );
          })}
        </div>

        {selectedPlatform && (
          <div className="mt-5 p-4 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-200">
              تم تجهيز رابط التحميل الخاص بـ{' '}
              <span className="font-bold text-white">
                {PLATFORMS.find((p) => p.id === selectedPlatform)?.title}
              </span>
            </div>
            <a
              href={PLATFORMS.find((p) => p.id === selectedPlatform)?.href}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-gradient-to-l from-[#E8482C] to-[#F97316] hover:brightness-110 transition-all text-center whitespace-nowrap shrink-0"
            >
              فتح رابط التحميل
            </a>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">رابط الموقع المباشر: i-cinema.live</span>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-orange-400" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>نسخ الرابط</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
