import React from 'react';
import { ShieldCheck, Clock, RefreshCw, Smartphone } from 'lucide-react';
import type { StoreThemeCustom } from './ThemeInjector';

interface Props {
  themeCustom?: StoreThemeCustom | null;
}

export const TrustBadgesStrip: React.FC<Props> = ({ themeCustom }) => {
  const allItems = [
    {
      id: 'delivery',
      icon: <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-store-primary" strokeWidth={1.75} />,
      title: themeCustom?.trustBadge1Title || 'توصيل فوري سريع',
      desc: themeCustom?.trustBadge1Desc || 'من رف المحل لباب بيتك',
      visible: themeCustom?.showTrustBadge1 !== false,
    },
    {
      id: 'prices',
      icon: <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-store-primary" strokeWidth={1.75} />,
      title: themeCustom?.trustBadge2Title || 'أسعار الكاشير الرسمية',
      desc: themeCustom?.trustBadge2Desc || 'نفس أسعار المحل بدون أي زيادة',
      visible: themeCustom?.showTrustBadge2 !== false,
    },
    {
      id: 'payment',
      icon: <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-store-primary" strokeWidth={1.75} />,
      title: themeCustom?.trustBadge3Title || 'دفع مرن وسهل',
      desc: themeCustom?.trustBadge3Desc || 'كاش عند الاستلام أو إنستاباي ومحافظ',
      visible: themeCustom?.showTrustBadge3 !== false,
    },
    {
      id: 'inspection',
      icon: <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 text-store-primary" strokeWidth={1.75} />,
      title: themeCustom?.trustBadge4Title || 'معاينة عند الاستلام',
      desc: themeCustom?.trustBadge4Desc || 'حق مراجعة طلبك قبل الاستلام',
      visible: themeCustom?.showTrustBadge4 !== false,
    },
  ];

  const items = allItems.filter(item => item.visible);

  if (items.length === 0) {
    return null;
  }

  const desktopGridColsClass =
    items.length === 1
      ? 'lg:grid-cols-1'
      : items.length === 2
      ? 'lg:grid-cols-2'
      : items.length === 3
      ? 'lg:grid-cols-3'
      : 'lg:grid-cols-4';

  return (
    <section aria-label="ضمانات وثقة المتجر" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 my-2 sm:my-3">
      {/* Mobile-First: Single horizontal swipeable pill strip so products appear above/near the fold */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {items.map(item => (
          <div
            key={item.id}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-store-card border border-store-line flex-shrink-0"
          >
            <span className="text-store-primary flex-shrink-0">{item.icon}</span>
            <span className="caption-4 text-store-text whitespace-nowrap">{item.title}</span>
          </div>
        ))}
      </div>

      {/* Tablet / Desktop: Clean structured row matching active badge count */}
      <div className={`hidden md:grid md:grid-cols-2 ${desktopGridColsClass} gap-3 bg-store-card p-3 sm:p-4 rounded-2xl border border-store-line`}>
        {items.map(item => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-store-card-subtle/60 hover:bg-store-card-subtle transition-colors duration-300 ease-rafiq"
          >
            <div className="w-10 h-10 rounded-lg bg-store-card border border-store-line flex items-center justify-center flex-shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="title-5 font-semibold text-store-text line-clamp-1">
                {item.title}
              </h3>
              <p className="caption-5 text-store-muted line-clamp-1 mt-0.5">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
