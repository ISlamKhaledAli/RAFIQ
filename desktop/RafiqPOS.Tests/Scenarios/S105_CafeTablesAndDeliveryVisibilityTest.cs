using System;
using System.Collections.Generic;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using RafiqPOS.Database;
using RafiqPOS.Models;
using RafiqPOS.Services;

namespace RafiqPOS.Tests.Scenarios
{
    [TestFixture]
    public class S105_CafeTablesAndDeliveryVisibilityTest : S30_Step3BFixtureBase
    {
        private static void EnableCafeFeatures()
        {
            DatabaseService.Settings.SetFeatureFlag("feature_cafe_restaurant", true);
            DatabaseService.Settings.SetFeatureFlag("feature_table_management", true);
            DatabaseService.Settings.SetFeatureFlag("feature_delivery_management", true);
            DatabaseService.Settings.SetFeatureFlag("feature_kot_printing", true);
        }

        [Test]
        public void TablesSave_WithoutIsActive_RemainsActiveAndVisibleOnGetAll()
        {
            EnableCafeFeatures();
            string uniqueName = "طاولة VIP اختبار " + Guid.NewGuid().ToString("N").Substring(0, 6);

            // Exact payload sent by FloorTablesModal.tsx before/without explicit isActive
            var saveRes = DispatchOk("tables:save", new JObject
            {
                { "name", uniqueName },
                { "zoneName", "الصالة الداخلية" },
                { "capacity", 6 },
                { "displayOrder", 1 }
            });
            var savedTable = saveRes.Data as RestaurantTable;
            Assert.IsNotNull(savedTable, "يجب إرجاع كائن الطاولة المحفوظة");
            Assert.IsTrue(savedTable.IsActive, "الطاولة الجديدة يجب أن تكون مفعّلة افتراضياً (IsActive = true)");

            var getRes = DispatchOk("tables:getAll", new JObject { { "includeInactive", false } });
            var visibleTables = getRes.Data as List<RestaurantTable>;
            Assert.IsNotNull(visibleTables);
            Assert.IsTrue(
                visibleTables.Exists(delegate(RestaurantTable t) { return t.Id == savedTable.Id && t.Name == uniqueName; }),
                "يجب أن تظهر الطاولة المضافة فوراً ضمن الطاولات المسجلة عند استدعاء tables:getAll"
            );

            // Editing the same table without sending isActive must keep it visible
            DispatchOk("tables:save", new JObject
            {
                { "id", savedTable.Id },
                { "name", uniqueName + " معدل" },
                { "zoneName", "الصالة الداخلية" },
                { "capacity", 8 },
                { "displayOrder", 2 }
            });

            var afterEditRes = DispatchOk("tables:getAll", new JObject { { "includeInactive", false } });
            var afterEditTables = afterEditRes.Data as List<RestaurantTable>;
            Assert.IsTrue(
                afterEditTables.Exists(delegate(RestaurantTable t) { return t.Id == savedTable.Id && t.Name == uniqueName + " معدل"; }),
                "تعديل الطاولة دون إرسال isActive يجب ألا يخفيها"
            );

            // Explicit deactivation must still be respected when requested
            DispatchOk("tables:save", new JObject
            {
                { "id", savedTable.Id },
                { "name", uniqueName + " معطل" },
                { "zoneName", "الصالة الداخلية" },
                { "capacity", 8 },
                { "displayOrder", 2 },
                { "isActive", false }
            });

            var activeOnly = DispatchOk("tables:getAll", new JObject { { "includeInactive", false } }).Data as List<RestaurantTable>;
            Assert.IsFalse(
                activeOnly.Exists(delegate(RestaurantTable t) { return t.Id == savedTable.Id; }),
                "التعطيل الصريح isActive=false يجب أن يُحترم عند استعلام الطاولات النشطة فقط"
            );
        }

        [Test]
        public void Migration70_HealsStrandedInactiveTables_AndStaysIdempotent()
        {
            string strandedId = "tbl_stranded_" + Guid.NewGuid().ToString("N").Substring(0, 8);
            Execute(@"
                INSERT INTO restaurant_tables (id, name, zone_name, capacity, status, display_order, is_active, created_at, updated_at)
                VALUES (@id, 'طاولة عالقة 0', 'الصالة الداخلية', 4, 'available', 99, 0, datetime('now'), datetime('now'));
            ", "@id", strandedId);

            // Simulate upgrading from schema 69 to 70
            Execute("DELETE FROM schema_migrations WHERE version >= 70;");
            MigrationRunner.ApplyMigrations(DatabaseService.ConnectionString, DatabaseService.DbPath);

            Assert.AreEqual(1L, Scalar("SELECT is_active FROM restaurant_tables WHERE id = @id;", "@id", strandedId),
                "الترحيل 70 يجب أن يعيد تفعيل الطاولات التي حُفظت بـ is_active=0 بسبب الخلل السابق");
            Assert.AreEqual((long)MigrationRunner.LATEST_SUPPORTED_VERSION, Scalar("SELECT MAX(version) FROM schema_migrations;"));

            // Running migrations again does not resurrect tables explicitly deactivated after upgrade
            Execute("UPDATE restaurant_tables SET is_active = 0 WHERE id = @id;", "@id", strandedId);
            MigrationRunner.ApplyMigrations(DatabaseService.ConnectionString, DatabaseService.DbPath);
            Assert.AreEqual(0L, Scalar("SELECT is_active FROM restaurant_tables WHERE id = @id;", "@id", strandedId),
                "إعادة تشغيل الترحيلات يجب أن تكون خاملة بعد تسجيل الإصدار 70");
        }

        [Test]
        public void DeliveryGetOrders_ReturnsAllActiveAndSettledOrders_AndSettlementSummaryMatchesContracts()
        {
            EnableCafeFeatures();
            OpenShift(50000);
            var product = CreateProduct("بيتزا دليفري اختبار", 12000, 7000, 100000);

            var zoneRes = DispatchOk("delivery:saveZone", new JObject
            {
                { "name", "حي المعادي" },
                { "feePiasters", 2000 },
                { "estimatedMinutes", 30 },
                { "isActive", true }
            });
            var zone = zoneRes.Data as DeliveryZone;
            Assert.IsNotNull(zone);

            var riderRes = DispatchOk("delivery:saveRider", new JObject
            {
                { "name", "كابتن أحمد" },
                { "phone", "01012345678" },
                { "vehicleType", "motorcycle" },
                { "commissionPerOrderPiasters", 1500 },
                { "status", "available" },
                { "isActive", true }
            });
            var rider = riderRes.Data as DeliveryRider;
            Assert.IsNotNull(rider);
            Assert.AreEqual(1500L, rider.CommissionPerOrderPiasters);

            var items = new JArray { CartLine(product, 1000, 12000) };
            var salePayload = SalePayload(items, 14000, "cash", 14000, null);
            salePayload["orderType"] = "delivery";
            salePayload["deliveryFeePiasters"] = 2000;
            salePayload["deliveryInfo"] = new JObject
            {
                { "customerName", "عميل الدليفري" },
                { "customerPhone", "01099887766" },
                { "deliveryAddress", "شارع 9 المعادي" },
                { "landmark", "بجوار المترو" },
                { "zoneId", zone.Id },
                { "zoneName", zone.Name },
                { "deliveryFeePiasters", 2000 }
            };

            DispatchOk("sales:create", salePayload);

            // Default filter 'all' without onlyUnsettled MUST return the newly created unsettled order
            var ordersAll = DispatchOk("delivery:getOrders", new JObject { { "statusFilter", "all" } }).Data as List<DeliveryOrder>;
            Assert.IsNotNull(ordersAll);
            Assert.AreEqual(1, ordersAll.Count, "فلتر statusFilter='all' يجب أن يُظهر الطلب الجديد فوراً");
            Assert.AreEqual(14000L, ordersAll[0].TotalToCollectPiasters);
            Assert.AreEqual("preparing", ordersAll[0].Status);
            Assert.IsFalse(ordersAll[0].IsSettled);

            // Fallback parameter alias 'status' used by PosView badge loader
            var ordersAlias = DispatchOk("delivery:getOrders", new JObject { { "status", "all" } }).Data as List<DeliveryOrder>;
            Assert.AreEqual(1, ordersAlias.Count, "معامل status='all' يجب أن يرجع نفس الطلبات");

            // Assign via canonical delivery:assignOrder command
            var assigned = DispatchOk("delivery:assignOrder", new JObject
            {
                { "orderId", ordersAll[0].Id },
                { "riderId", rider.Id }
            }).Data as DeliveryOrder;
            Assert.AreEqual("out_for_delivery", assigned.Status);
            Assert.AreEqual(rider.Id, assigned.RiderId);

            // Mark delivered
            var delivered = DispatchOk("delivery:updateStatus", new JObject
            {
                { "orderId", assigned.Id },
                { "status", "delivered" }
            }).Data as DeliveryOrder;
            Assert.AreEqual("delivered", delivered.Status);

            // Verify unsettled filter explicitly
            var unsettledOnly = DispatchOk("delivery:getOrders", new JObject
            {
                { "statusFilter", "all" },
                { "onlyUnsettled", true }
            }).Data as List<DeliveryOrder>;
            Assert.AreEqual(1, unsettledOnly.Count);

            var settledOnlyBefore = DispatchOk("delivery:getOrders", new JObject
            {
                { "statusFilter", "all" },
                { "onlyUnsettled", false }
            }).Data as List<DeliveryOrder>;
            Assert.AreEqual(0, settledOnlyBefore.Count);

            // Rider settlement summary & execution
            var summary = DispatchOk("delivery:getRiderSummary", new JObject { { "riderId", rider.Id } }).Data as RiderSettlementSummary;
            Assert.IsNotNull(summary);
            Assert.AreEqual(1, summary.UnsettledOrdersCount);
            Assert.AreEqual(1500L, summary.RiderCommissionPiasters);
            Assert.AreEqual(12500L, summary.NetDrawerDepositPiasters);

            DispatchOk("delivery:settleRider", new JObject { { "riderId", rider.Id } });

            var ordersAfterSettle = DispatchOk("delivery:getOrders", new JObject { { "statusFilter", "all" } }).Data as List<DeliveryOrder>;
            Assert.AreEqual(1, ordersAfterSettle.Count, "الطلب يظل ظاهراً في الكل بعد التصفية مع isSettled=true");
            Assert.IsTrue(ordersAfterSettle[0].IsSettled);
        }

        [Test]
        public void TablesUpdateOrder_PopulatesActiveHeldSaleId()
        {
            EnableCafeFeatures();
            var table = DispatchOk("tables:save", new JObject
            {
                { "name", "طاولة صالة اختبار KOT" },
                { "zoneName", "الصالة الداخلية" },
                { "capacity", 4 },
                { "displayOrder", 1 }
            }).Data as RestaurantTable;

            DispatchOk("tables:open", new JObject
            {
                { "tableId", table.Id },
                { "guestsCount", 2 },
                { "waiterName", "كابتن كريم" }
            });

            var product = CreateProduct("شاي بالنعناع", 2000, 500, 50000);
            var cartArray = new JArray { CartLine(product, 1000, 2000) };

            var updated = DispatchOk("tables:updateOrder", new JObject
            {
                { "tableId", table.Id },
                { "cartJson", cartArray.ToString() },
                { "subtotalPiasters", 2000 },
                { "discountPiasters", 0 },
                { "totalPiasters", 2000 },
                { "itemsCount", 1 },
                { "guestsCount", 2 },
                { "waiterName", "كابتن كريم" }
            }).Data as RestaurantTable;

            Assert.IsNotNull(updated);
            Assert.IsFalse(string.IsNullOrWhiteSpace(updated.ActiveHeldSaleId), "tables:updateOrder يجب أن يُرجع activeHeldSaleId الفعلي");
            Assert.AreNotEqual(updated.Id, updated.ActiveHeldSaleId, "activeHeldSaleId هو معرف الطلب المعلق وليس معرف الطاولة");
        }
    }
}
