import React, { useEffect, useRef, useState } from 'react';
import type { CartItem } from '../types';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

interface Props {
  cartItems: CartItem[];
  onOpenCart: () => void;
}

export const FloatingCartBar: React.FC<Props> = ({ cartItems, onOpenCart }) => {
  const totalItems = cartItems.reduce((acc, i) => acc + i.quantity, 0);
  const [badgePop, setBadgePop] = useState<'a' | 'b'>('a');
  const [isScrolled, setIsScrolled] = useState(false);
  const prevTotalRef = useRef(totalItems);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 180);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (totalItems > 0 && totalItems !== prevTotalRef.current) {
      setBadgePop(prev => (prev === 'a' ? 'b' : 'a'));
    }
    prevTotalRef.current = totalItems;
  }, [totalItems]);

  if (totalItems === 0) return null;

  let totalPiasters = 0;
  cartItems.forEach(i => {
    totalPiasters += i.product.price_piasters * i.quantity;
  });
  const totalPounds = (totalPiasters / 100).toFixed(2);

  const itemsCountLabel =
    totalItems === 1 ? 'صنف واحد' : totalItems === 2 ? 'صنفان' : `${totalItems} أصناف`;

  return (
    <div
      className={`fixed bottom-[calc(58px+env(safe-area-inset-bottom,0px))] sm:bottom-5 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto z-40 sm:w-auto sm:min-w-[340px] sm:max-w-[440px] motion-panel ${
        isScrolled ? '' : 'sm:hidden'
      }`}
    >
      <button
        type="button"
        onClick={onOpenCart}
        className="w-full flex items-center justify-between gap-3 bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast p-3 rounded-2xl shadow-lg btn-spring border border-white/15 group cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
            <ShoppingBag className="w-5 h-5 text-white" strokeWidth={1.75} />
            <span
              data-pop={badgePop}
              className="absolute -top-1.5 -right-1.5 bg-store-accent text-store-accent-contrast text-xs font-semibold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center tabular-nums"
            >
              {totalItems}
            </span>
          </div>
          <div className="text-right min-w-0">
            <div className="hidden sm:flex caption-4 text-white/85 items-center gap-1.5 whitespace-nowrap">
              <span>سلة المشتريات</span>
              <span className="w-1 h-1 rounded-full bg-store-accent shrink-0" />
              <span>{itemsCountLabel}</span>
            </div>
            <div className="flex sm:block items-baseline gap-2">
              <span className="text-base sm:text-lg font-semibold tracking-tight tabular-nums whitespace-nowrap">
                {totalPounds} <span className="text-xs font-medium text-white/85">ج.م</span>
              </span>
              <span className="sm:hidden caption-4 text-white/80 whitespace-nowrap">
                · {itemsCountLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white/15 group-hover:bg-white/25 px-3 py-2 rounded-lg button-sm whitespace-nowrap shrink-0 transition-colors duration-300 ease-rafiq">
          <span>إتمام الطلب</span>
          <ArrowLeft className="w-4 h-4 transition-transform duration-300 ease-rafiq group-hover:-translate-x-1" strokeWidth={1.75} />
        </div>
      </button>
    </div>
  );
};
