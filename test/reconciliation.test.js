var assert = require('assert');
var fs = require('fs');
var path = require('path');

var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');
var reports = require('../lib/reports');

var db = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'db.json'), 'utf8'));

var order1001 = db.orders.filter(function (order) {
  return order.id === 1001;
})[0];
var checkout1001 = pricing.computeTotals(order1001.items, order1001.coupon);
var invoice1001 = invoice.computeInvoiceFigures(order1001);

assert.strictEqual(checkout1001.subtotal, 610);
assert.strictEqual(checkout1001.tax, 66.9);
assert.strictEqual(checkout1001.total, 676.9);
assert.strictEqual(invoice1001.subtotal, 610);
assert.strictEqual(invoice1001.tax, 66.9);
assert.strictEqual(invoice1001.total, 676.9);
assert.strictEqual(invoice1001.rows[0].gstPercent, 18);
assert.strictEqual(invoice1001.rows[1].gstPercent, 5);

var reconciliation = reports.getGstReconciliation(db);
assert.strictEqual(
  reconciliation.mismatchCount,
  0,
  'Expected all active orders to reconcile; mismatches: ' +
    JSON.stringify(reconciliation.rows.filter(function (row) { return !row.matched; }))
);

console.log('PASS: order #1001 checkout and invoice totals reconcile');
console.log('PASS: all active orders reconcile (' + reconciliation.totalChecked + ' checked)');
