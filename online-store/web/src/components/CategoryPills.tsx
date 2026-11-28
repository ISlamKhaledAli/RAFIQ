import React, { useEffect, useRef } from 'react';
import type { Category } from '../types';
import { Layers, LayoutGrid, Utensils, Coffee, Milk, Croissant, SprayCan as Spray, Sparkles, Heart } from 'lucide-react';

interface Props {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  isSticky?: boolean;
}

export const CategoryPills: React.FC<Props> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  isSticky = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (selectedCategoryId && pillRefs.current[selectedCategoryId]) {
      const pill = pillRefs.current[selectedCategoryId];
      pill?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedCategoryId]);

  const getCategoryIcon = (name: string, isSelected: boolean) => {
    const iconClass = `w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-store-primary'}`;
    if (name.includes('الكل')) return <LayoutGrid className={iconClass} strokeWidth={1.75} />;
    if (name.includes('ألبان') || name.includes('جبن') || name.includes('لبن')) return <Milk className={iconClass} strokeWidth={1.75} />;
    if (name.includes('مخبوزات') || name.includes('فطار') || name.includes('عيش')) return <Croissant className={iconClass} strokeWidth={1.75} />;
    if (name.includes('مشروبات') || name.includes('عصائر') || name.includes('شاي') || name.includes('قهوة')) return <Coffee className={iconClass} strokeWidth={1.75} />;
    if (name.includes('منظفات') || name.includes('عناية') || name.includes('غسيل')) return <Spray className={iconClass} strokeWidth={1.75} />;
    if (name.includes('بقالة') || name.includes('أرز') || name.includes('زيت') || name.includes('مكرونة')) return <Utensils className={iconClass} strokeWidth={1.75} />;
    if (name.includes('عروض') || name.includes('تخفيض')) return <Sparkles className={iconClass} strokeWidth={1.75} />;
    if (name.includes('مفضلة')) return <Heart className={iconClass} strokeWidth={1.75} />;
    return <Layers className={iconClass} strokeWidth={1.75} />;
  };

  return (
    <div
      ref={containerRef}
      className={`py-2 overflow-x-auto no-scrollbar scroll-smooth transition-colors duration-300 ease-rafiq ${
        isSticky
          ? 'sticky top-12 z-20 glass-header border-b border-store-line px-2'
          : ''
      }`}
    >
      <div className="flex items-center gap-2 min-w-max px-1">
        {categories.map(cat => {
          const isSelected = selectedCategoryId === cat.id;
          const productCount = cat.visible_products ?? cat.total_products;
          return (
            <button
              key={cat.id}
              ref={el => {
                pillRefs.current[cat.id] = el;
              }}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl caption-3 btn-spring cursor-pointer whitespace-nowrap border ${
                isSelected
                  ? 'bg-store-primary text-store-primary-contrast border-store-primary shadow-sm'
                  : 'bg-store-card text-store-text hover:bg-store-card-subtle hover:text-store-primary border-store-line'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors duration-300 ease-rafiq ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-store-card-subtle text-store-primary'
                }`}
              >
                {getCategoryIcon(cat.name, isSelected)}
              </span>
              <span>{cat.name}</span>
              {typeof productCount === 'number' && productCount > 0 && (
                <span
                  className={`caption-4 px-1.5 py-0.5 rounded-full tabular-nums ${
                    isSelected
                      ? 'bg-white/25 text-white'
                      : 'bg-store-card-subtle text-store-muted'
                  }`}
                >
                  {productCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
