import React from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';

interface Props {
  currentSubtotalPiasters: number;
  freeShippingThresholdPiasters?: number;
  unlockedMessage?: string;
}

export const FreeShippingProgressBar: React.FC<Props> = ({
  currentSubtotalPiasters,
  freeShippingThresholdPiasters = 25000,
  unlockedMessage,
}) => {
  const currentPounds = Math.floor(currentSubtotalPiasters / 100);
  const thresholdPounds = Math.floor(freeShippingThresholdPiasters / 100);
  const remainingPounds = Math.max(0, thresholdPounds - currentPounds);
  const progressPercent = Math.min(100, Math.round((currentSubtotalPiasters / freeShippingThresholdPiasters) * 100));
  const isUnlocked = remainingPounds === 0;

  return (
    <div className="bg-store-primary-light/60 border border-store-primary/20 rounded-xl p-3">
      <div className="flex items-center justify-between caption-3 mb-2 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {isUnlocked ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-store-secondary flex-shrink-0 animate-pop" strokeWidth={1.75} />
              <span className="font-semibold text-store-primary text-xs truncate">
                {unlockedMessage || 'تم تفعيل التوصيل المجاني لطلبك'}
              </span>
            </>
          ) : (
            <>
              <Truck className="w-4 h-4 text-store-primary flex-shrink-0" strokeWidth={1.75} />
              <span className="text-xs text-store-text leading-snug">
                أضف أصنافاً بقيمة{' '}
                <strong className="font-semibold text-store-primary tabular-nums">{remainingPounds} ج.م</strong>{' '}
                للحصول على توصيل مجاني
              </span>
            </>
          )}
        </div>
        <span className="caption-3 text-store-primary tabular-nums flex-shrink-0">
          {progressPercent}%
        </span>
      </div>

      {/* Progress Bar Track (flat surface, transform/width smooth deceleration) */}
      <div className="w-full h-2 rounded-full bg-store-card border border-store-primary/15 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-rafiq ${
            isUnlocked ? 'bg-store-secondary' : 'bg-store-primary'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};
