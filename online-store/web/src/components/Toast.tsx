import React, { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';

interface Props {
  message: string;
  toastKey?: number;
  isVisible: boolean;
  onClose: () => void;
}

export const Toast: React.FC<Props> = ({
  message,
  toastKey,
  isVisible,
  onClose,
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onCloseRef.current();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, toastKey]);

  if (!isVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[114px] inset-x-3 sm:bottom-6 sm:left-6 sm:right-auto z-50 flex justify-center sm:justify-start pointer-events-none"
    >
      <div
        key={toastKey}
        className="inline-flex items-center gap-2 max-w-[90vw] sm:max-w-xs bg-store-primary text-store-primary-contrast px-3.5 py-2 rounded-full shadow-lg border border-white/15 motion-toast"
      >
        <span className="w-5 h-5 rounded-full bg-store-secondary text-white flex items-center justify-center shrink-0">
          <Check className="w-3 h-3" strokeWidth={2.5} />
        </span>
        <span className="caption-3 truncate">{message}</span>
      </div>
    </div>
  );
};
