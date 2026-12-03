export interface SyncLabItem {
  id: string;
  name: string;
  shortName: string;
  barcode: string;
  unit: string;
  pricePiasters: number;
  stock: number;
  thumbUrl: string;
}

export interface SyncLabState {
  items: SyncLabItem[];
  selectedId: string;
  syncStep: number;
  lastEventText: string;
  soldCountToday: number;
}

export const INITIAL_SYNC_LAB_ITEMS: SyncLabItem[] = [
  {
    id: 'p-rice',
    name: 'أرز مصري فاخر 1 كجم',
    shortName: 'أرز مصري 1 كجم',
    barcode: '622123450001',
    unit: 'كجم',
    pricePiasters: 3500,
    stock: 45,
    thumbUrl: '/showcase/sync-rice.webp',
  },
  {
    id: 'p-oil',
    name: 'زيت زيتون بكر ممتاز 750 مل',
    shortName: 'زيت زيتون 750 مل',
    barcode: '622123450004',
    unit: 'زجاجة',
    pricePiasters: 14500,
    stock: 28,
    thumbUrl: '/showcase/sync-oil.webp',
  },
  {
    id: 'p-honey',
    name: 'عسل نحل زهور البرسيم 500 جم',
    shortName: 'عسل نحل 500 جم',
    barcode: '622123450010',
    unit: 'برطمان',
    pricePiasters: 9500,
    stock: 16,
    thumbUrl: '/showcase/sync-honey.webp',
  },
  {
    id: 'p-coffee',
    name: 'توليفة بن إسبريسو محوّج 500 جم',
    shortName: 'بن محوّج 500 جم',
    barcode: '622123450007',
    unit: 'باكو',
    pricePiasters: 12000,
    stock: 40,
    thumbUrl: '/showcase/sync-coffee.webp',
  },
];

export function formatSyncEgp(piasters: number): string {
  return (piasters / 100).toFixed(2);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function preloadSyncThumbs(onLoaded: () => void): Map<string, HTMLImageElement> {
  const cache = new Map<string, HTMLImageElement>();
  const urls = [
    ...INITIAL_SYNC_LAB_ITEMS.map(it => it.thumbUrl),
    '/logo_white.png',
  ];
  for (const url of urls) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => onLoaded();
    img.src = url;
    cache.set(url, img);
  }
  return cache;
}

export function drawPosMonitorCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SyncLabState,
  imgCache: Map<string, HTMLImageElement>
) {
  const selected = state.items.find(i => i.id === state.selectedId) || state.items[0];
  ctx.save();
  ctx.direction = 'rtl';

  // Crisp Light ERP Surface
  ctx.fillStyle = '#F3F6F4';
  ctx.fillRect(0, 0, w, h);

  // Header Bar (#00372D)
  ctx.fillStyle = '#00372D';
  ctx.fillRect(0, 0, w, 84);

  const logo = imgCache.get('/logo_white.png');
  if (logo && logo.complete && logo.naturalWidth > 0) {
    ctx.drawImage(logo, w - 78, 18, 48, 48);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('نظام رفيق · شاشة الكاشير (بدون نت)', w - 96, 36);

  ctx.fillStyle = '#9BB6AC';
  ctx.font = '500 17px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('أصناف المحل متصلة لحظياً بالمتجر الأونلاين', w - 96, 62);

  // Sync Status Pill at Left Header
  const pillColor = state.syncStep > 0 ? '#CED46A' : '#0B261E';
  drawRoundedRect(ctx, 26, 20, 250, 44, 14);
  ctx.fillStyle = pillColor;
  ctx.fill();
  if (state.syncStep === 0) {
    ctx.strokeStyle = 'rgba(95, 191, 162, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = state.syncStep > 0 ? '#04110D' : '#5FBFA2';
  ctx.font = '700 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(
    state.syncStep > 0 ? 'جاري التحديث للمتجر...' : 'مربوط بالمتجر • لايف',
    151,
    43
  );

  // Right Grid (2x2 Products, x = 440 .. 1250)
  const gridLeft = 456;
  const gridTop = 110;
  const gap = 20;
  const cardW = (w - gridLeft - 28 - gap) / 2;
  const cardH = (h - gridTop - 28 - gap) / 2;

  state.items.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    // RTL order: col 0 on right, col 1 on left
    const cx = col === 0 ? gridLeft + cardW + gap : gridLeft;
    const cy = gridTop + row * (cardH + gap);
    const isSel = item.id === selected.id;

    drawRoundedRect(ctx, cx, cy, cardW, cardH, 24);
    ctx.fillStyle = isSel ? '#004D3F' : '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = isSel ? 4 : 2;
    ctx.strokeStyle = isSel ? '#CED46A' : '#DCE1DC';
    ctx.stroke();

    // Product studio photo thumbnail at top-right of card
    const thumbSize = 132;
    const thumbX = cx + cardW - thumbSize - 18;
    const thumbY = cy + 18;
    drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 18);
    ctx.fillStyle = '#F6F4EC';
    ctx.fill();
    const thumbImg = imgCache.get(item.thumbUrl);
    if (thumbImg && thumbImg.complete && thumbImg.naturalWidth > 0) {
      ctx.save();
      drawRoundedRect(ctx, thumbX + 4, thumbY + 4, thumbSize - 8, thumbSize - 8, 14);
      ctx.clip();
      ctx.drawImage(thumbImg, thumbX + 4, thumbY + 4, thumbSize - 8, thumbSize - 8);
      ctx.restore();
    }

    // Stock badge top-left of card
    drawRoundedRect(ctx, cx + 18, cy + 20, 146, 36, 12);
    ctx.fillStyle =
      item.stock <= 0
        ? '#B23A2E'
        : isSel
          ? 'rgba(206, 212, 106, 0.2)'
          : '#E6F2ED';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle =
      item.stock <= 0 ? '#FFFFFF' : isSel ? '#CED46A' : '#006D41';
    ctx.font = '700 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(
      item.stock > 0 ? `الرصيد: ${item.stock}` : 'نفد الرصيد',
      cx + 91,
      cy + 39
    );

    // Price big headline left-bottom
    ctx.textAlign = 'left';
    ctx.fillStyle = isSel ? '#CED46A' : '#006D41';
    ctx.font = '700 36px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(`${formatSyncEgp(item.pricePiasters)} ج.م`, cx + 20, cy + cardH - 38);

    // Product Arabic Title below photo
    ctx.textAlign = 'right';
    ctx.fillStyle = isSel ? '#FFFFFF' : '#0B1A15';
    ctx.font = '700 24px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(item.shortName, cx + cardW - 20, cy + 186);

    ctx.fillStyle = isSel ? 'rgba(255,255,255,0.72)' : '#52605D';
    ctx.font = '500 16px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(`الوحدة: ${item.unit} · ${item.barcode}`, cx + cardW - 20, cy + 220);
  });

  // Left Checkout Panel (x = 28 .. 430)
  const panelX = 28;
  const panelY = 110;
  const panelW = 400;
  const panelH = h - 138;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#DCE1DC';
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0B1A15';
  ctx.font = '700 26px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('الفاتورة الحالية #1044', panelX + panelW - 24, panelY + 42);

  // Active item line box
  drawRoundedRect(ctx, panelX + 20, panelY + 80, panelW - 40, 148, 18);
  ctx.fillStyle = '#F4F7F5';
  ctx.fill();
  ctx.strokeStyle = '#D4DFDA';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#004D3F';
  ctx.font = '700 22px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(selected.shortName, panelX + panelW - 36, panelY + 120);

  ctx.fillStyle = '#475B54';
  ctx.font = '600 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(`الكمية بالمحل: 1 ${selected.unit}`, panelX + panelW - 36, panelY + 158);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#006D41';
  ctx.font = '700 28px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(`${formatSyncEgp(selected.pricePiasters)} ج.م`, panelX + 36, panelY + 195);

  // Sync Live Feed Status Box
  drawRoundedRect(ctx, panelX + 20, panelY + 250, panelW - 40, 126, 18);
  ctx.fillStyle = '#E9F0EC';
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#00372D';
  ctx.font = '700 19px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('حالة الربط اللحظي:', panelX + panelW - 36, panelY + 286);

  ctx.fillStyle = '#1E3A31';
  ctx.font = '500 17px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  const msg = state.lastEventText.length > 34
    ? state.lastEventText.slice(0, 34) + '...'
    : state.lastEventText;
  ctx.fillText(msg, panelX + panelW - 36, panelY + 328);

  // Total Footer Box (#00372D)
  drawRoundedRect(ctx, panelX + 20, panelY + panelH - 170, panelW - 40, 146, 20);
  ctx.fillStyle = '#00372D';
  ctx.fill();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9BB6AC';
  ctx.font = '600 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('إجمالي الصنف المعروض', panelX + panelW - 40, panelY + panelH - 130);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(`${formatSyncEgp(selected.pricePiasters)} ج.م`, panelX + panelW - 40, panelY + panelH - 76);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#CED46A';
  ctx.font = '700 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(`مبيعات: ${state.soldCountToday}`, panelX + 38, panelY + panelH - 128);

  ctx.restore();
}

export function drawPhoneStoreCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SyncLabState,
  imgCache: Map<string, HTMLImageElement>
) {
  const selected = state.items.find(i => i.id === state.selectedId) || state.items[0];
  ctx.save();
  ctx.direction = 'rtl';

  // Mobile Store Background (#F6F7F4)
  ctx.fillStyle = '#F6F7F4';
  ctx.fillRect(0, 0, w, h);

  // Crisp White Top Header (padding below top dynamic island)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, 178);
  ctx.fillStyle = '#E2E8E0';
  ctx.fillRect(0, 178, w, 2);

  // Top Logo Badge
  drawRoundedRect(ctx, w - 82, 56, 54, 54, 15);
  ctx.fillStyle = '#004D3F';
  ctx.fill();
  const logo = imgCache.get('/logo_white.png');
  if (logo && logo.complete && logo.naturalWidth > 0) {
    ctx.drawImage(logo, w - 73, 65, 36, 36);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0B1A15';
  ctx.font = '700 24px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('متجر رفيق الرسمي', w - 98, 72);

  ctx.fillStyle = '#006D41';
  ctx.font = '600 16px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('نفس أسعار المحل · 0% عمولة', w - 98, 100);

  // Live Badge on Left Header
  drawRoundedRect(ctx, 26, 62, 134, 40, 14);
  ctx.fillStyle = state.syncStep > 0 ? '#CED46A' : '#E6F2ED';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = state.syncStep > 0 ? '#04110D' : '#004D3F';
  ctx.font = '700 16px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(state.syncStep > 0 ? 'بيتحدث...' : 'مفتوح الآن', 93, 83);

  // Fake Search Bar
  drawRoundedRect(ctx, 26, 124, w - 52, 38, 12);
  ctx.fillStyle = '#F1F5F4';
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#52605D';
  ctx.font = '500 16px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('ابحث في عروض وأصناف المحل...', w - 44, 144);

  // FEATURED LIVE PRODUCT HERO CARD (Huge & Crisp)
  const cardX = 24;
  const cardY = 202;
  const cardW = w - 48;
  const cardH = 690;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = state.syncStep > 0 ? 5 : 2;
  ctx.strokeStyle = state.syncStep > 0 ? '#CED46A' : '#DCE1DC';
  ctx.stroke();

  // Studio Image Frame inside Phone Card
  const imgX = cardX + 20;
  const imgY = cardY + 20;
  const imgW = cardW - 40;
  const imgH = 340;
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 22);
  ctx.fillStyle = '#F6F4EC';
  ctx.fill();

  const thumbImg = imgCache.get(selected.thumbUrl);
  if (thumbImg && thumbImg.complete && thumbImg.naturalWidth > 0) {
    const pad = 16;
    const size = Math.min(imgW, imgH) - pad * 2;
    ctx.drawImage(thumbImg, imgX + (imgW - size) / 2, imgY + (imgH - size) / 2, size, size);
  }

  // Stock Status Pill Overlaid Top-Left of Product Frame
  drawRoundedRect(ctx, imgX + 16, imgY + 16, 178, 42, 14);
  ctx.fillStyle = selected.stock > 0 ? '#004D3F' : '#B23A2E';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(
    selected.stock > 0 ? `متوفر: ${selected.stock} ${selected.unit}` : 'خلص من المحل',
    imgX + 105,
    imgY + 38
  );

  // Official Price Pill Top-Right
  drawRoundedRect(ctx, imgX + imgW - 146, imgY + 16, 130, 38, 12);
  ctx.fillStyle = '#CED46A';
  ctx.fill();
  ctx.fillStyle = '#04110D';
  ctx.font = '700 16px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('سعر المحل', imgX + imgW - 81, imgY + 36);

  // Title & Barcode
  ctx.textAlign = 'right';
  ctx.fillStyle = '#52605D';
  ctx.font = '500 16px "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(`باركود ${selected.barcode}`, cardX + cardW - 24, imgY + imgH + 34);

  ctx.fillStyle = '#0B1A15';
  ctx.font = '700 28px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(selected.name, cardX + cardW - 24, imgY + imgH + 74);

  // Giant Price Readout
  drawRoundedRect(ctx, cardX + 20, imgY + imgH + 108, cardW - 40, 108, 20);
  ctx.fillStyle = '#F3F7F4';
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#52605D';
  ctx.font = '600 17px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('السعر المحدث للزبون', cardX + cardW - 38, imgY + imgH + 138);

  ctx.fillStyle = '#004D3F';
  ctx.font = '700 44px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(`${formatSyncEgp(selected.pricePiasters)} ج.م`, cardX + cardW - 38, imgY + imgH + 182);

  // Green Order Button
  drawRoundedRect(ctx, cardX + 20, cardY + cardH - 86, cardW - 40, 64, 18);
  ctx.fillStyle = selected.stock > 0 ? '#004D3F' : '#64748B';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(
    selected.stock > 0 ? 'اطلب دلوقتي من /rafiq ←' : 'غير متوفر حالياً',
    cardX + cardW / 2,
    cardY + cardH - 53
  );

  // Other Products Mini Row Below Hero Card
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0B1A15';
  ctx.font = '700 19px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('باقي أصناف المتجر المتوفرة', w - 26, cardY + cardH + 34);

  const others = state.items.filter(it => it.id !== selected.id).slice(0, 2);
  const miniW = (cardW - 14) / 2;
  others.forEach((it, idx) => {
    const mx = idx === 0 ? cardX + miniW + 14 : cardX;
    const my = cardY + cardH + 56;
    drawRoundedRect(ctx, mx, my, miniW, 114, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E2E8E0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0B1A15';
    ctx.font = '700 17px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(it.shortName, mx + miniW - 14, my + 40);

    ctx.fillStyle = '#006D41';
    ctx.font = '700 22px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(`${formatSyncEgp(it.pricePiasters)} ج.م`, mx + miniW - 14, my + 82);
  });

  // Bottom App Tab Bar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, h - 78, w, 78);
  ctx.fillStyle = '#DCE1DC';
  ctx.fillRect(0, h - 78, w, 2);

  const navLabels = ['الرئيسية', 'الأقسام', 'السلة', 'طلباتي'];
  const slotW = w / navLabels.length;
  navLabels.forEach((lbl, idx) => {
    const nx = w - (idx + 0.5) * slotW;
    ctx.textAlign = 'center';
    ctx.fillStyle = idx === 0 ? '#004D3F' : '#52605D';
    ctx.font = '700 18px "Readex Pro", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(lbl, nx, h - 38);
  });

  ctx.restore();
}
