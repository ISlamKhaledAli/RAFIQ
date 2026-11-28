import React from 'react';
import type { Category, Store } from '../types';
import { ToggleSwitch } from './admin/ToggleSwitch';
import {
  Layers,
  LayoutGrid,
  Flame,
  CheckCircle2,
  Clock,
  MapPin,
  Truck,
  Utensils,
  Milk,
  Coffee,
  Croissant,
  SprayCan as Spray,
  Heart,
} from 'lucide-react';

interface Props {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  featuredOnly: boolean;
  onToggleFeatured: () => void;
  inStockOnly: boolean;
  onToggleInStock: () => void;
  wishlistCount?: number;
  wishlistOnly?: boolean;
  onToggleWishlistOnly?: () => void;
  store: Store;
}

export const DesktopSidebar: React.FC<Props> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  featuredOnly,
  onToggleFeatured,
  inStockOnly,
  onToggleInStock,
  wishlistCount,
  wishlistOnly,
  onToggleWishlistOnly,
  store,
}) => {
  const getCategoryIcon = (name: string, isSelected: boolean) => {
    const iconClass = `w-4 h-4 ${isSelected ? 'text-white' : 'text-store-muted group-hover:text-store-primary'}`;
    if (name.includes('الكل')) return <LayoutGrid className={iconClass} strokeWidth={1.75} />;
    if (name.includes('ألبان') || name.includes('جبن')) return <Milk className={iconClass} strokeWidth={1.75} />;
    if (name.includes('مخبوزات') || name.includes('فطار')) return <Croissant className={iconClass} strokeWidth={1.75} />;
    if (name.includes('مشروبات') || name.includes('عصائر')) return <Coffee className={iconClass} strokeWidth={1.75} />;
    if (name.includes('منظفات')) return <Spray className={iconClass} strokeWidth={1.75} />;
    if (name.includes('بقالة')) return <Utensils className={iconClass} strokeWidth={1.75} />;
    return <Layers className={iconClass} strokeWidth={1.75} />;
  };

  return (
    <aside className="hidden lg:block w-72 flex-shrink-0 space-y-5">
      {/* Categories Card (outer rounded-2xl 16px, p-4 16px -> inner rounded-lg 8px / rounded-xl 12px) */}
      <div className="bg-store-card rounded-2xl border border-store-line p-4 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-store-line/60">
          <h3 className="title-4 font-semibold text-store-text flex items-center gap-2">
            <Layers className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
            <span>أقسام المنتجات</span>
          </h3>
          <span className="caption-4 text-store-muted tabular-nums">{categories.length} أقسام</span>
        </div>

        <nav aria-label="أقسام المتجر" className="space-y-1">
          {categories.map(cat => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`w-full group flex items-center justify-between px-3 py-2.5 rounded-xl caption-3 btn-spring cursor-pointer ${
                  isSelected
                    ? 'bg-store-primary text-store-primary-contrast shadow-sm'
                    : 'text-store-text hover:bg-store-card-subtle hover:text-store-primary'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`p-1.5 rounded-lg transition-colors duration-300 ease-rafiq ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-store-card-subtle text-store-muted'
                    }`}
                  >
                    {getCategoryIcon(cat.name, isSelected)}
                  </span>
                  <span className="truncate">{cat.name}</span>
                </div>
                {isSelected && <span className="w-2 h-2 rounded-full bg-white flex-shrink-0" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Filters Card */}
      <div className="bg-store-card rounded-2xl border border-store-line p-4 space-y-3">
        <h4 className="title-4 font-semibold text-store-text pb-3 border-b border-store-line/60">
          تصفية سريعة
        </h4>

        <div className="space-y-2">
          <div
            role="button"
            tabIndex={0}
            onClick={onToggleFeatured}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleFeatured();
              }
            }}
            className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors duration-300 ease-rafiq border ${
              featuredOnly
                ? 'bg-store-primary-light/60 border-store-primary/30'
                : 'border-transparent hover:bg-store-card-subtle'
            }`}
          >
            <div className="flex items-center gap-2 caption-3 text-store-text select-none">
              <Flame className="w-4 h-4 text-store-primary shrink-0" strokeWidth={1.75} />
              <span>عروض وتخفيضات فقط</span>
            </div>
            <ToggleSwitch
              checked={featuredOnly}
              onChange={() => onToggleFeatured()}
              size="sm"
              activeClassName="bg-store-primary hover:bg-store-primary-hover"
            />
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={onToggleInStock}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleInStock();
              }
            }}
            className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors duration-300 ease-rafiq border ${
              inStockOnly
                ? 'bg-store-primary-light/60 border-store-primary/30'
                : 'border-transparent hover:bg-store-card-subtle'
            }`}
          >
            <div className="flex items-center gap-2 caption-3 text-store-text select-none">
              <CheckCircle2 className="w-4 h-4 text-store-primary shrink-0" strokeWidth={1.75} />
              <span>المتوفر بالمخزن فقط</span>
            </div>
            <ToggleSwitch
              checked={inStockOnly}
              onChange={() => onToggleInStock()}
              size="sm"
              activeClassName="bg-store-primary hover:bg-store-primary-hover"
            />
          </div>

          {onToggleWishlistOnly && (
            <div
              role="button"
              tabIndex={0}
              onClick={onToggleWishlistOnly}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleWishlistOnly();
                }
              }}
              className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors duration-300 ease-rafiq border ${
                wishlistOnly
                  ? 'bg-rose-50 border-rose-300'
                  : 'border-transparent hover:bg-store-card-subtle'
              }`}
            >
              <div className="flex items-center gap-2 caption-3 text-store-text select-none">
                <Heart
                  strokeWidth={1.75}
                  className={`w-4 h-4 shrink-0 ${wishlistOnly ? 'fill-rose-500 text-rose-500' : 'text-store-muted'}`}
                />
                <span>المفضلة فقط</span>
                {wishlistCount !== undefined && wishlistCount > 0 && (
                  <span className="caption-4 bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </div>
              <ToggleSwitch
                checked={Boolean(wishlistOnly)}
                onChange={() => onToggleWishlistOnly()}
                size="sm"
                activeClassName="bg-rose-600 hover:bg-rose-700"
              />
            </div>
          )}
        </div>
      </div>

      {/* Store Info Widget */}
      <div className="bg-store-card rounded-2xl border border-store-line p-4 space-y-3">
        <h4 className="title-4 font-semibold text-store-text pb-3 border-b border-store-line/60 flex items-center gap-2">
          <Clock className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
          <span>مواعيد العمل والتوصيل</span>
        </h4>

        {store.working_hours ? (
          <div className="space-y-2 caption-2 text-store-muted">
            {Object.entries(store.working_hours).map(([day, hrs]) => (
              <div key={day} className="flex flex-col gap-1 pb-2">
                <div className="flex justify-between">
                  <span className="text-store-muted">{day}:</span>
                  <span className="font-semibold text-store-text">{hrs}</span>
                </div>
                <div className="h-px w-full bg-store-line/50" aria-hidden="true" />
              </div>
            ))}
          </div>
        ) : (
          <p className="caption-2 text-store-muted">مفتوح يومياً لخدمتكم</p>
        )}

        {store.address && (
          <div className="pt-1 flex items-start gap-2 caption-2 text-store-muted">
            <MapPin className="w-4 h-4 text-store-primary flex-shrink-0 mt-0.5" strokeWidth={1.75} />
            <span className="leading-snug text-store-text">{store.address.replace(/\s*[•]\s*/g, ' · ')}</span>
          </div>
        )}

        {store.min_order_amount > 0 && (
          <div className="p-3 rounded-xl bg-store-primary-light/60 border border-store-primary/20 caption-3 text-store-primary flex items-center gap-2">
            <Truck className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
            <span className="tabular-nums">الحد الأدنى للطلب: {(store.min_order_amount / 100).toFixed(2)} ج.م</span>
          </div>
        )}
      </div>
    </aside>
  );
};
