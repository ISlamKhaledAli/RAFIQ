import React from 'react';
import {
  UtensilsCrossed,
  ShoppingBag,
  Bike,
  LayoutGrid,
  Printer,
  Users,
  Save,
  FileText,
  MapPin,
  X,
} from 'lucide-react';
import type { OrderMode, RestaurantTable, DeliveryOrderCreateInfo } from '../../types/cafe';
import { formatArabicCurrency, normalizeArabicNumerals } from '../../utils/money';
import { formatPhoneDisplay } from '../../utils/phoneFormat';
import { AppButton } from '../../components/AppButton';

interface PosOrderModeBarProps {
  orderType: OrderMode;
  onOrderTypeChange: (mode: OrderMode) => void;
  showTableManagement: boolean;
  showKitchenPrinter: boolean;
  showDeliveryManagement: boolean;
  activeTable: RestaurantTable | null;
  occupiedTablesCount: number;
  onOpenFloorMap: () => void;
  onClearActiveTable: () => void;
  onSaveTableOrder: () => void;
  onPrintPreBill: () => void;
  onPrintKot: () => void;
  kotPrinting: boolean;
  tableSaving: boolean;
  deliveryInfo: DeliveryOrderCreateInfo | null;
  activeDeliveryOrdersCount: number;
  onOpenDeliveryModal: (initialTab?: 'order_setup' | 'active_orders' | 'rider_settlement' | 'zones_riders') => void;
  serviceChargePercent: number;
  onServiceChargePercentChange: (pct: number) => void;
  cartNotEmpty: boolean;
}

export const PosOrderModeBar: React.FC<PosOrderModeBarProps> = ({
  orderType,
  onOrderTypeChange,
  showTableManagement,
  showKitchenPrinter,
  showDeliveryManagement,
  activeTable,
  occupiedTablesCount,
  onOpenFloorMap,
  onClearActiveTable,
  onSaveTableOrder,
  onPrintPreBill,
  onPrintKot,
  kotPrinting,
  tableSaving,
  deliveryInfo,
  activeDeliveryOrdersCount,
  onOpenDeliveryModal,
  serviceChargePercent,
  onServiceChargePercentChange,
  cartNotEmpty,
}) => {
  const needsTable = orderType === 'dine_in' && showTableManagement && !activeTable;
  const hasUtilityRow =
    (orderType === 'dine_in' && showTableManagement) ||
    (orderType === 'delivery' && showDeliveryManagement) ||
    showKitchenPrinter;

  return (
    <div className="bg-surface dark:bg-surface-dark border-b border-line dark:border-line-dark shrink-0 select-none flex flex-col">
      {/* Row 1: Mode Switcher + Floor Map & Delivery Hub */}
      <div className="px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
        {/* Order Mode Switcher */}
        <div className="flex items-center gap-1 bg-surface-2 dark:bg-surface-dark-2 p-1 rounded-xl border border-line dark:border-line-dark">
          {showTableManagement && (
            <button
              type="button"
              onClick={() => onOrderTypeChange('dine_in')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                orderType === 'dine_in'
                  ? 'bg-brand dark:bg-brand-dark-soft text-white dark:text-brand-bright shadow-sm dark:ring-1 dark:ring-inset dark:ring-brand-bright/40'
                  : 'text-ink-muted dark:text-ink-dark-muted hover:text-ink dark:hover:text-ink-dark hover:bg-surface dark:hover:bg-surface-dark-3'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>صالة (طاولات)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOrderTypeChange('takeaway')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              orderType === 'takeaway'
                ? 'bg-brand dark:bg-brand-dark-soft text-white dark:text-brand-bright shadow-sm dark:ring-1 dark:ring-inset dark:ring-brand-bright/40'
                : 'text-ink-muted dark:text-ink-dark-muted hover:text-ink dark:hover:text-ink-dark hover:bg-surface dark:hover:bg-surface-dark-3'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>تيك أواي (سفري)</span>
          </button>

          {showDeliveryManagement && (
            <button
              type="button"
              onClick={() => onOrderTypeChange('delivery')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                orderType === 'delivery'
                  ? 'bg-brand dark:bg-brand-dark-soft text-white dark:text-brand-bright shadow-sm dark:ring-1 dark:ring-inset dark:ring-brand-bright/40'
                  : 'text-ink-muted dark:text-ink-dark-muted hover:text-ink dark:hover:text-ink-dark hover:bg-surface dark:hover:bg-surface-dark-3'
              }`}
            >
              <Bike className="w-3.5 h-3.5" />
              <span>دليفري (توصيل)</span>
            </button>
          )}
        </div>

        {/* Floor Map & Delivery Command Triggers */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {showTableManagement && (
            <AppButton variant={needsTable ? 'warningSoft' : 'secondary'} size="sm" icon={LayoutGrid} onClick={onOpenFloorMap}>
              <span>{needsTable ? 'اختر طاولة للطلب' : 'خريطة الصالة والطاولات'}</span>
              {occupiedTablesCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-warn-bright/30 dark:bg-warn-dark-soft text-ink dark:text-warn-bright text-xs font-black tabular-nums">
                  {occupiedTablesCount} مشغولة
                </span>
              )}
            </AppButton>
          )}

          {showDeliveryManagement && (
            <AppButton variant="secondary" size="sm" icon={Bike} onClick={() => onOpenDeliveryModal('active_orders')}>
              <span>الدليفري والطيارين</span>
              {activeDeliveryOrdersCount > 0 && (
                <span className="min-w-[1.25rem] text-center px-1.5 py-0.5 rounded-full bg-brand dark:bg-brand-bright text-white dark:text-surface-dark text-xs font-black tabular-nums">
                  {activeDeliveryOrdersCount}
                </span>
              )}
            </AppButton>
          )}
        </div>
      </div>

      {/* Row 2: Active Order Context (Table Info / Delivery Address / Service Charge / Hold & Print Actions) */}
      {hasUtilityRow && (
        <div className="px-3 py-1.5 bg-surface-2/70 dark:bg-surface-dark-2/70 border-t border-line/70 dark:border-line-dark/70 flex items-center justify-between gap-2 flex-wrap">
          {/* Context Side */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            {orderType === 'dine_in' && showTableManagement && (
              <>
                {activeTable ? (
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-brand/10 dark:bg-brand-dark-soft border border-brand/30 dark:border-brand-bright/30 text-xs">
                    <UtensilsCrossed className="w-3.5 h-3.5 text-brand dark:text-brand-bright shrink-0" />
                    <span className="font-black text-ink dark:text-ink-dark">{activeTable.name}</span>
                    <span className="text-ink-muted dark:text-ink-dark-muted font-bold">({activeTable.zoneName})</span>
                    {activeTable.guestsCount > 0 && (
                      <span className="flex items-center gap-1 text-ink-muted dark:text-ink-dark-muted font-bold">
                        <Users className="w-3 h-3" />
                        {activeTable.guestsCount}
                      </span>
                    )}
                    {activeTable.waiterName && (
                      <span className="text-brand dark:text-brand-bright font-bold">• {activeTable.waiterName}</span>
                    )}
                    <AppButton
                      variant="dangerSubtle"
                      size="xs"
                      icon={X}
                      onClick={onClearActiveTable}
                      aria-label="إلغاء تحديد الطاولة من الشاشة"
                      className="-my-1"
                    />
                  </div>
                ) : (
                  <span className="text-xs font-bold text-ink-muted dark:text-ink-dark-muted">
                    طلب صالة: اختر طاولة من الخريطة أعلاه
                  </span>
                )}

                {/* Service Charge Quick Input (blank when 0 — no numeric clutter) */}
                <label className="flex items-center gap-1.5 bg-surface dark:bg-surface-dark px-2.5 py-1 rounded-xl border border-line dark:border-line-dark text-xs cursor-text">
                  <span className="text-ink-muted dark:text-ink-dark-muted font-bold">خدمة صالة %</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={serviceChargePercent > 0 ? String(serviceChargePercent) : ''}
                    placeholder="بدون"
                    onChange={(e) => {
                      const digits = normalizeArabicNumerals(e.target.value).replace(/[^0-9]/g, '');
                      if (!digits) {
                        onServiceChargePercentChange(0);
                        return;
                      }
                      const val = Math.max(0, Math.min(30, parseInt(digits, 10)));
                      onServiceChargePercentChange(Number.isNaN(val) ? 0 : val);
                    }}
                    title="نسبة خدمة الصالة (من 0 إلى 30%)"
                    aria-label="نسبة خدمة الصالة"
                    className="w-12 bg-surface-2 dark:bg-surface-dark-2 border border-line dark:border-line-dark rounded-lg px-1 py-0.5 text-center font-mono font-black text-ink dark:text-ink-dark placeholder:font-sans placeholder:font-semibold placeholder:text-ink-muted/60 dark:placeholder:text-ink-dark-muted/60 focus:outline-none focus:border-brand dark:focus:border-brand-bright tabular-nums"
                  />
                </label>
              </>
            )}

            {orderType === 'delivery' && showDeliveryManagement && (
              deliveryInfo ? (
                <AppButton variant="soft" size="xs" icon={MapPin} onClick={() => onOpenDeliveryModal('order_setup')}>
                  <span className="font-black text-ink dark:text-ink-dark">{deliveryInfo.customerName}</span>
                  <span className="text-ink-muted dark:text-ink-dark-muted font-bold">({formatPhoneDisplay(deliveryInfo.customerPhone)})</span>
                  {deliveryInfo.zoneName && (
                    <span className="px-1.5 py-0.5 rounded bg-surface dark:bg-surface-dark-2 text-brand dark:text-brand-bright font-black">
                      {deliveryInfo.zoneName} • {formatArabicCurrency(deliveryInfo.deliveryFeePiasters)}
                    </span>
                  )}
                </AppButton>
              ) : (
                <AppButton variant="warningSoft" size="xs" icon={MapPin} onClick={() => onOpenDeliveryModal('order_setup')}>
                  تحديد عنوان ومنطقة التوصيل
                </AppButton>
              )
            )}

            {orderType === 'takeaway' && (
              <span className="text-xs font-bold text-ink-muted dark:text-ink-dark-muted flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-brand dark:text-brand-bright" />
                <span>طلب سفري (تيك أواي)</span>
              </span>
            )}
          </div>

          {/* Action Buttons Side */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {orderType === 'dine_in' && showTableManagement && activeTable && (
              <>
                <AppButton variant="success" size="xs" icon={Save} disabled={tableSaving || !cartNotEmpty} onClick={onSaveTableOrder}>
                  {tableSaving ? 'جاري التعليق...' : 'تعليق وحفظ بالطاولة'}
                </AppButton>
                <AppButton
                  variant="secondary"
                  size="xs"
                  icon={FileText}
                  disabled={!cartNotEmpty}
                  onClick={onPrintPreBill}
                  title="طباعة شيك مبدئي للمراجعة دون إغلاق الطاولة"
                >
                  شيك مبدئي
                </AppButton>
              </>
            )}

            {showKitchenPrinter && (
              <AppButton
                variant="secondary"
                size="xs"
                icon={Printer}
                disabled={!cartNotEmpty || kotPrinting}
                onClick={onPrintKot}
                title="إرسال الأصناف لطابعة المطبخ والبار (بدون أسعار)"
              >
                {kotPrinting ? 'جاري الإرسال...' : 'إرسال للمطبخ / البار'}
              </AppButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
