import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readRel = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

describe('Cafe Tables, Delivery Command Center & Recipe contracts', () => {
  it('RestaurantTable sets IsActive = true in default constructor and FloorTablesModal sends isActive: true', () => {
    const models = readRel('desktop/Models/CafeModels.cs');
    assert.match(models, /public class RestaurantTable[\s\S]*?public RestaurantTable\(\)[\s\S]*?IsActive\s*=\s*true;/);

    const floorModal = readRel('frontend/src/views/pos/FloorTablesModal.tsx');
    assert.match(floorModal, /invoke\('tables:save',\s*\{[\s\S]*?isActive:\s*true/);
    assert.doesNotMatch(floorModal, /window\.confirm/);
  });

  it('IpcDispatcher.Cafe parses onlyUnsettled as nullable bool? and DeliveryRepository treats "all" status as no filter', () => {
    const dispatcher = readRel('desktop/Bridge/IpcDispatcher.Cafe.cs');
    assert.match(dispatcher, /bool\?\s+unsettledOnly\s*=\s*null;/);
    assert.match(dispatcher, /pObj\["statusFilter"\]\s*\?\?\s*pObj\["status"\]/);

    const repo = readRel('desktop/Repositories/DeliveryRepository.cs');
    assert.match(repo, /normalizedStatus\s*==\s*"all"/);
  });

  it('DeliveryCommandModal uses registered command delivery:assignOrder and exact backend DTO fields', () => {
    const modal = readRel('frontend/src/views/pos/DeliveryCommandModal.tsx');
    assert.match(modal, /invoke\('delivery:assignOrder'/);
    assert.doesNotMatch(modal, /delivery:assignRider/);
    assert.doesNotMatch(modal, /cashToCollectPiasters|fixedFeePerOrderPiasters|totalRiderCommissionPiasters|netDrawerAmountPiasters|dark:text-ink-muted-dark/);
    assert.match(modal, /totalToCollectPiasters/);
    assert.match(modal, /commissionPerOrderPiasters/);
    assert.match(modal, /riderCommissionPiasters/);
    assert.match(modal, /netDrawerDepositPiasters/);
    assert.match(modal, /value:\s*'returned'/);
  });

  it('PosView aligns loadCafeStats, tables:updateOrder, printer:printKOT, table hold clear, and hides barcode bar in cafe mode', () => {
    const pos = readRel('frontend/src/views/PosView.tsx');
    assert.match(pos, /invoke<DeliveryOrder\[\]>\('delivery:getOrders',\s*\{\s*statusFilter:\s*'all'\s*\}\)/);
    assert.doesNotMatch(pos, /deliveryStatus/);
    assert.match(pos, /updatedTable\.activeHeldSaleId|savedTable\?\.activeHeldSaleId/);
    assert.match(pos, /orderCallNumber:/);
    assert.match(pos, /const persistActiveTableOrder = useCallback/);
    assert.match(pos, /const handleSaveTableOrder = useCallback[\s\S]*?setCart\(\[\]\);[\s\S]*?setServiceChargePercent\(0\);[\s\S]*?setActiveTable\(null\);/);
    assert.match(pos, /\{\(!showCafeMode \|\| !showFastItems\) && \(\s*<PosBarcodeBar/);
  });

  it('PosOrderModeBar hides zero service charge, shows clear placeholder, and groups controls into two clean rows', () => {
    const modeBar = readRel('frontend/src/views/pos/PosOrderModeBar.tsx');
    assert.match(modeBar, /value=\{serviceChargePercent > 0 \? String\(serviceChargePercent\) : ''\}/);
    assert.match(modeBar, /placeholder="بدون"/);
    assert.match(modeBar, /px-3 py-1\.5 rounded-lg text-xs font-black/);
  });

  it('RecipeManagerModal aligns ingredientProductId and estimatedCostPiasters with CafeModels', () => {
    const recipeModal = readRel('frontend/src/components/RecipeManagerModal.tsx');
    assert.match(recipeModal, /ingredientProductId:/);
    assert.match(recipeModal, /ingredientProductName:/);
    assert.match(recipeModal, /estimatedCostPiasters/);
    assert.doesNotMatch(recipeModal, /(?:\.\s*rawProductId|rawProductId\s*:|rawProductName|rawProductCostPiasters|calculatedCostPiasters)/);
  });
});
