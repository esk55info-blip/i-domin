import React from 'react';
import { MessageCircle, Send } from 'lucide-react';

export interface SocialLinkItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'chat',
    label: 'بوابة الشات',
    href: 'https://chat.i-cinema.live',
    icon: <MessageCircle className="w-4 h-4" />,
  },
  {
    id: 'telegram',
    label: 'تيليجرام',
    href: 'https://t.me',
    icon: <Send className="w-4 h-4" />,
  },
  {
    id: 'instagram',
    label: 'إنستغرام',
    href: 'https://instagram.com',
    icon: (
      <svg
        className="w-4 h-4"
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
    ),
  },
  {
    id: 'x',
    label: 'منصة X',
    href: 'https://x.com',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export const CompactSocialIcons: React.FC = () => {
  return (
    <div
      className="flex items-center justify-center gap-2.5"
      aria-label="حسابات التواصل الاجتماعي"
    >
      {SOCIAL_LINKS.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          className="glass-control w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:scale-105 transition-all duration-200"
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
};
