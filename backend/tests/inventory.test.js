import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createBatchInventoryService,
  selectFefoBatches,
} from '../src/services/batchInventoryService.js';

describe('Phase 12: Advanced Batch Inventory, FEFO & Transactions', () => {
  it('selects batches using FEFO and excludes expired or blocked batches', () => {
    const batches = [
      { id: 1, batch_number: 'EXP-OLD', expiry_date: '2024-01-01', available_quantity: 50, is_blocked: 0 },
      { id: 2, batch_number: 'BLK-1', expiry_date: '2029-01-01', available_quantity: 50, is_blocked: 1 },
      { id: 3, batch_number: 'FEFO-LATER', expiry_date: '2028-06-01', available_quantity: 10, is_blocked: 0 },
      { id: 4, batch_number: 'FEFO-FIRST', expiry_date: '2027-06-01', available_quantity: 4, is_blocked: 0 },
    ];

    const allocs = selectFefoBatches(batches, 7, new Date('2026-12-30'));
    assert.equal(allocs.length, 2);
    assert.equal(allocs[0].batchNumber, 'FEFO-FIRST');
    assert.equal(allocs[0].quantity, 4);
    assert.equal(allocs[1].batchNumber, 'FEFO-LATER');
    assert.equal(allocs[1].quantity, 3);

    // Oversell prevention
    assert.throws(
      () => selectFefoBatches(batches, 20, new Date('2026-12-30')),
      /Insufficient sellable/i
    );
  });

  it('reserves, releases on cancellation, and deducts stock on fulfillment inside transactions', async () => {
    const batchStore = [
      {
        id: 10,
        product_id: 1,
        batch_number: 'B-10',
        expiry_date: '2028-12-31',
        available_quantity: 10,
        reserved_quantity: 0,
        damaged_quantity: 0,
        returned_quantity: 0,
        is_blocked: 0,
      },
    ];
    const allocStore = [];
    const movementStore = [];
    let nextAllocId = 1;

    const execQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT * FROM product_batches')) {
        return batchStore.filter((b) => b.product_id === Number(params[0]));
      }
      if (q.startsWith('UPDATE product_batches SET available_quantity = available_quantity - ?')) {
        const b = batchStore.find((x) => x.id === params[2]);
        b.available_quantity -= params[0];
        b.reserved_quantity += params[1];
        return { affectedRows: 1 };
      }
      if (q.startsWith('INSERT INTO order_batch_allocations')) {
        allocStore.push({
          id: nextAllocId++,
          order_id: params[0],
          product_id: params[1],
          batch_id: params[2],
          quantity: params[3],
          status: 'reserved',
          batch_number: 'B-10',
        });
        return { insertId: nextAllocId };
      }
      if (q.startsWith('INSERT INTO inventory_movements')) {
        movementStore.push({ type: sql.includes("'RESERVE'") ? 'RESERVE' : sql.includes("'RELEASE'") ? 'RELEASE' : 'DEDUCT', qty: params[3] });
        return { insertId: 1 };
      }
      if (q.startsWith('SELECT COALESCE(SUM(')) {
        return [{ sellableQty: batchStore[0].available_quantity, nearestExpiry: '2028-12-31' }];
      }
      if (q.startsWith('SELECT a.*, b.batch_number FROM order_batch_allocations')) {
        return allocStore.filter((a) => a.order_id === Number(params[0]) && a.status === 'reserved');
      }
      if (q.startsWith('UPDATE product_batches SET available_quantity = available_quantity + ?')) {
        const b = batchStore.find((x) => x.id === params[2]);
        b.available_quantity += params[0];
        b.reserved_quantity -= params[1];
        return { affectedRows: 1 };
      }
      if (q.startsWith('UPDATE product_batches SET reserved_quantity = GREATEST')) {
        const b = batchStore.find((x) => x.id === params[1]);
        b.reserved_quantity -= params[0];
        return { affectedRows: 1 };
      }
      if (q.startsWith("UPDATE order_batch_allocations SET status = 'released'")) {
        const a = allocStore.find((x) => x.id === params[0]);
        if (a) a.status = 'released';
        return { affectedRows: 1 };
      }
      if (q.startsWith("UPDATE order_batch_allocations SET status = 'deducted'")) {
        const a = allocStore.find((x) => x.id === params[0]);
        if (a) a.status = 'deducted';
        return { affectedRows: 1 };
      }
      return [];
    };

    const svc = createBatchInventoryService(execQuery, async (cb) => cb(execQuery));

    // Reserve 4 units for Order 100
    await svc.reserveStockForOrder(execQuery, 100, [{ productId: 1, quantity: 4 }]);
    assert.equal(batchStore[0].available_quantity, 6);
    assert.equal(batchStore[0].reserved_quantity, 4);

    // Release on cancellation
    await svc.releaseReservedStock(execQuery, 100, 1);
    assert.equal(batchStore[0].available_quantity, 10);
    assert.equal(batchStore[0].reserved_quantity, 0);
    assert.equal(allocStore[0].status, 'released');

    // Reserve 3 units for Order 101 and deduct on fulfillment
    await svc.reserveStockForOrder(execQuery, 101, [{ productId: 1, quantity: 3 }]);
    assert.equal(batchStore[0].available_quantity, 7);
    assert.equal(batchStore[0].reserved_quantity, 3);

    await svc.deductReservedStock(execQuery, 101, 1);
    assert.equal(batchStore[0].available_quantity, 7);
    assert.equal(batchStore[0].reserved_quantity, 0);
  });
});
