import React, { useEffect, useRef, useState } from 'react';
import { Home, Layers, ShoppingBag, Clock, MessageSquare } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface Props {
  activeTab: string;
  cartCount: number;
  whatsappPhone?: string | null;
  onSelectTab: (tab: string) => void;
  onOpenCart: () => void;
  onOpenTracker: () => void;
}

export const MobileBottomNav: React.FC<Props> = ({
  activeTab,
  cartCount,
  whatsappPhone,
  onSelectTab,
  onOpenCart,
  onOpenTracker,
}) => {
  const [badgePop, setBadgePop] = useState<'a' | 'b'>('a');
  const prevCartCountRef = useRef(cartCount);

  useEffect(() => {
    if (cartCount > 0 && cartCount !== prevCartCountRef.current) {
      setBadgePop(prev => (prev === 'a' ? 'b' : 'a'));
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  return (
    <nav
      aria-label="التنقل السفلي"
      className="sm:hidden fixed bottom-0 left-0 right-0 z-40 glass-nav border-t border-store-line px-2 py-1 bottom-safe"
    >
      <div className="grid grid-cols-5 items-center justify-around">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex flex-col items-center justify-center min-h-[44px] py-1 rounded-xl transition-colors duration-300 ease-rafiq btn-spring cursor-pointer ${
            activeTab === 'home' ? 'text-store-primary' : 'text-store-muted hover:text-store-text'
          }`}
        >
          <Home className="w-5 h-5" strokeWidth={activeTab === 'home' ? 2.2 : 1.75} />
          <span className="caption-4 mt-0.5 leading-tight">الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('categories')}
          className={`flex flex-col items-center justify-center min-h-[44px] py-1 rounded-xl transition-colors duration-300 ease-rafiq btn-spring cursor-pointer ${
            activeTab === 'categories' ? 'text-store-primary' : 'text-store-muted hover:text-store-text'
          }`}
        >
          <Layers className="w-5 h-5" strokeWidth={activeTab === 'categories' ? 2.2 : 1.75} />
          <span className="caption-4 mt-0.5 leading-tight">الأقسام</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center min-h-[44px] py-1 text-store-muted hover:text-store-primary transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span
                data-pop={badgePop}
                className="absolute -top-1.5 -right-2 bg-store-secondary text-white text-xs font-semibold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center tabular-nums"
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </div>
          <span className="caption-4 mt-0.5 leading-tight">السلة</span>
        </button>

        <button
          type="button"
          onClick={onOpenTracker}
          className="flex flex-col items-center justify-center min-h-[44px] py-1 text-store-muted hover:text-store-text transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
        >
          <Clock className="w-5 h-5" strokeWidth={1.75} />
          <span className="caption-4 mt-0.5 leading-tight">طلباتي</span>
        </button>

        {whatsappPhone ? (
          <a
            href={buildWhatsAppUrl(whatsappPhone)}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center min-h-[44px] py-1 text-store-secondary hover:text-store-primary transition-colors duration-300 ease-rafiq btn-spring"
          >
            <MessageSquare className="w-5 h-5" strokeWidth={1.75} />
            <span className="caption-4 mt-0.5 leading-tight">محادثة</span>
          </a>
        ) : (
          <div className="w-5 h-5" />
        )}
      </div>
    </nav>
  );
};
