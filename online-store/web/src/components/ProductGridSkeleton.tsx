import React from 'react';
import type { StoreLayoutTemplate } from './ThemeInjector';

interface Props {
  count?: number;
  gridClass?: string;
  layoutTemplate?: StoreLayoutTemplate;
}

export const ProductGridSkeleton: React.FC<Props> = ({
  count = 8,
  gridClass = 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-5',
  layoutTemplate = 'classic',
}) => {
  const isFood = layoutTemplate === 'food';
  const isBoutique = layoutTemplate === 'boutique';
  const isCompact = layoutTemplate === 'compact';

  if (isFood) {
    return (
      <div className={gridClass} aria-busy="true" aria-label="جاري تحميل المنتجات">
        {[...Array(count)].map((_, i) => (
          <div
            key={i}
            className="bg-store-card rounded-3xl border border-store-line p-3 sm:p-4 flex gap-4 animate-pulse"
          >
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-xl bg-store-card-subtle flex-shrink-0" />
            <div className="flex-1 flex flex-col justify-between py-1">
              <div className="space-y-2">
                <div className="h-4 w-24 bg-store-card-subtle rounded-md" />
                <div className="h-4 w-3/4 bg-store-card-subtle rounded-md" />
                <div className="h-3 w-full bg-store-card-subtle rounded-md" />
              </div>
              <div className="pt-3 border-t border-store-line/60 flex items-center justify-between">
                <div className="h-5 w-16 bg-store-card-subtle rounded-lg" />
                <div className="h-8 w-20 bg-store-card-subtle rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={gridClass} aria-busy="true" aria-label="جاري تحميل المنتجات">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="bg-store-card rounded-3xl border border-store-line p-3 space-y-3 animate-pulse"
        >
          <div
            className={`w-full rounded-xl bg-store-card-subtle ${
              isBoutique ? 'aspect-[4/5]' : isCompact ? 'aspect-[4/3]' : 'aspect-square'
            }`}
          />
          <div className="h-3 w-1/3 bg-store-card-subtle rounded-md" />
          <div className="space-y-1.5 min-h-[2.5rem]">
            <div className="h-4 w-4/5 bg-store-card-subtle rounded-md" />
            <div className="h-3.5 w-1/2 bg-store-card-subtle rounded-md" />
          </div>
          <div className="pt-3 border-t border-store-line/60 flex items-center justify-between">
            <div className="h-5 w-16 bg-store-card-subtle rounded-lg" />
            <div className="h-8 w-16 bg-store-card-subtle rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
};
