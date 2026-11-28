import React from 'react';
import { Flame, Sparkles, Truck, Award, Percent, LayoutGrid } from 'lucide-react';
import type { StoreThemeCustom } from './ThemeInjector';

export interface StoryItem {
  id: string;
  title: string;
  badge?: string;
  icon: React.ReactNode;
  toneClass: string;
  hasUnseenRing?: boolean;
}

interface Props {
  activeStoryId?: string | null;
  onSelectStory: (storyId: string) => void;
  themeCustom?: StoreThemeCustom | null;
}

export const StoreStoriesBar: React.FC<Props> = ({ activeStoryId, onSelectStory, themeCustom }) => {
  const rawStories: Array<StoryItem & { visible: boolean }> = [
    {
      id: 'deals',
      title: themeCustom?.storyDealsTitle || 'عروض حصرية',
      badge: themeCustom?.storyDealsBadge || 'خصومات',
      icon: <Flame className="w-5 h-5" strokeWidth={1.75} />,
      toneClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
      hasUnseenRing: true,
      visible: themeCustom?.showStoryDeals !== false,
    },
    {
      id: 'best_sellers',
      title: themeCustom?.storyBestSellersTitle || 'الأكثر طلباً',
      badge: themeCustom?.storyBestSellersBadge || 'رائج',
      icon: <Award className="w-5 h-5" strokeWidth={1.75} />,
      toneClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      hasUnseenRing: true,
      visible: themeCustom?.showStoryBestSellers !== false,
    },
    {
      id: 'new_arrivals',
      title: themeCustom?.storyNewArrivalsTitle || 'وصل حديثاً',
      badge: themeCustom?.storyNewArrivalsBadge || 'جديد',
      icon: <Sparkles className="w-5 h-5" strokeWidth={1.75} />,
      toneClass: 'bg-store-primary-light text-store-primary border-store-primary/25',
      hasUnseenRing: false,
      visible: themeCustom?.showStoryNewArrivals !== false,
    },
    {
      id: 'free_delivery',
      title: themeCustom?.storyFreeDeliveryTitle || 'شحن مجاني',
      badge: themeCustom?.storyFreeDeliveryBadge || 'توفير',
      icon: <Truck className="w-5 h-5" strokeWidth={1.75} />,
      toneClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
      hasUnseenRing: false,
      visible: themeCustom?.showStoryFreeDelivery !== false,
    },
    {
      id: 'combos',
      title: themeCustom?.storyCombosTitle || 'توفير العائلة',
      badge: themeCustom?.storyCombosBadge || 'باقات',
      icon: <Percent className="w-5 h-5" strokeWidth={1.75} />,
      toneClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
      hasUnseenRing: false,
      visible: themeCustom?.showStoryCombos !== false,
    },
    {
      id: 'all',
      title: themeCustom?.storyAllTitle || 'كافة الأصناف',
      badge: themeCustom?.storyAllBadge || 'الكل',
      icon: <LayoutGrid className="w-5 h-5" strokeWidth={1.75} />,
      toneClass: 'bg-store-card-subtle text-store-text border-store-line',
      hasUnseenRing: false,
      visible: themeCustom?.showStoryAll !== false,
    },
  ];

  const stories = rawStories.filter(s => s.visible);

  if (stories.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="تصنيفات وعروض سريعة"
      className="w-full py-3 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-x-auto no-scrollbar scroll-smooth"
    >
      <div className="flex items-stretch gap-3 min-w-max">
        {stories.map(story => {
          const isActive = activeStoryId === story.id;
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => onSelectStory(story.id)}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-2xl border transition-all duration-300 ease-rafiq btn-spring cursor-pointer ${
                isActive
                  ? 'bg-store-primary text-store-primary-contrast border-store-primary shadow-sm'
                  : 'bg-store-card text-store-text border-store-line hover:border-store-primary/40 hover:bg-store-card-subtle'
              }`}
            >
              {/* Squircle Icon Tile (Nested radius: outer rounded-2xl 16px - p-2 8px = rounded-lg 8px) */}
              <div
                className={`w-10 h-10 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors duration-300 ease-rafiq ${
                  isActive
                    ? 'bg-white/15 text-white border-white/25'
                    : story.toneClass
                }`}
              >
                {story.icon}
              </div>

              <div className="text-right">
                <div className={`caption-3 ${isActive ? 'text-white' : 'text-store-text'}`}>
                  {story.title}
                </div>
                {story.badge && (
                  <div
                    className={`caption-5 mt-0.5 ${
                      isActive ? 'text-white/80' : 'text-store-muted'
                    }`}
                  >
                    {story.badge}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
