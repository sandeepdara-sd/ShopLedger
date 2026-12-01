var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function summary(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  };
}

test('invoice matches checkout for mixed HSN slabs with a capped pre-tax coupon', function () {
  var items = [
    { name: 'Rice', price: 500, qty: 2, hsn: '1006' },
    { name: 'Ghee', price: 620, qty: 2, hsn: '0405' }
  ];
  var coupon = 'SAVE10';
  var billed = pricing.computeTotals(items, coupon);
  var order = {
    id: 1010, items: items, coupon: coupon, subtotal: billed.subtotal,
    discount: billed.discount, tax: billed.tax, total: billed.total
  };
  var printed = invoice.computeInvoiceFigures(order);

  assert.deepEqual(summary(printed), {
    subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49
  });
  assert.deepEqual(summary(printed), summary(billed));
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[5, 46.65], [12, 138.84]]);
  var html = invoice.render(order);
  assert.match(html, /<td class="r">5%<\/td><td class="r">₹46\.65<\/td>/);
  assert.match(html, /<td class="r">12%<\/td><td class="r">₹138\.84<\/td>/);
  assert.match(html, /Coupon Discount \(SAVE10\).*?-₹150\.00/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹2275\.49<\/td>/);
});

test('CURRENT BEHAVIOUR: #1001 prints mixed HSN slabs when gstRate is absent', function () {
  // Saved items can have an HSN without an explicit GST rate.
  var items = [
    { name: 'Rice', price: 250, qty: 2, hsn: '1006', gstRate: undefined },
    { name: 'Ghee', price: 300, qty: 1, hsn: '0405', gstRate: undefined }
  ];
  var coupon = '';
  var printed = invoice.computeInvoiceFigures({ items: items, coupon: coupon });
  var billed = pricing.computeTotals(items, coupon);

  assert.deepEqual(summary(printed), {
    subtotal: 800, discount: 0, tax: 61, cgst: 30.5, sgst: 30.5, total: 861
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[5, 25], [12, 36]]);
  assert.deepEqual(summary(printed), summary(billed));
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 reduces taxable value before GST', function () {
  var items = [
    { name: 'Tea', price: 250, qty: 4, hsn: '0902', gstRate: 18 }
  ];
  var coupon = 'SAVE10';
  var printed = invoice.computeInvoiceFigures({ items: items, coupon: coupon });
  var billed = pricing.computeTotals(items, coupon);

  assert.deepEqual(summary(printed), {
    subtotal: 1000, discount: 100, tax: 162, cgst: 81, sgst: 81, total: 1062
  });
  assert.equal(printed.rows[0].gstPercent, 18);
  assert.equal(printed.rows[0].lineTax, 162);
  assert.deepEqual(summary(printed), summary(billed));
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 applies the ₹150 cap on a ₹2,240 invoice', function () {
  var items = [
    { name: 'Rice', price: 560, qty: 4, hsn: '1006', gstRate: undefined }
  ];
  var coupon = 'SAVE10';
  var printed = invoice.computeInvoiceFigures({ items: items, coupon: coupon });
  var billed = pricing.computeTotals(items, coupon);

  assert.deepEqual(summary(printed), {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5
  });
  assert.equal(printed.rows[0].gstPercent, 5);
  assert.equal(printed.rows[0].lineTax, 104.5);
  assert.deepEqual(summary(printed), summary(billed));
});

test('CURRENT BEHAVIOUR: #1008 all-18% items without a coupon match checkout', function () {
  var items = [
    { name: 'Tea', price: 250, qty: 2, hsn: '0902', gstRate: undefined },
    { name: 'Coffee', price: 250, qty: 1, hsn: '0901', gstRate: undefined }
  ];
  var coupon = '';
  var printed = invoice.computeInvoiceFigures({ items: items, coupon: coupon });
  var billed = pricing.computeTotals(items, coupon);

  assert.deepEqual(summary(printed), {
    subtotal: 750, discount: 0, tax: 135, cgst: 67.5, sgst: 67.5, total: 885
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[18, 90], [18, 45]]);
  assert.deepEqual(summary(printed), summary(billed));
});
