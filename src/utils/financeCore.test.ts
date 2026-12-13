import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanAccount,
  dailyNudge,
  dailyStatus,
  dayLabel,
  exportTransactionsToCsv,
  formatAmountInput,
  formatRp,
  formatShort,
  groupByDay,
  groupDigits,
  parseAmount,
  parseImportedCsv,
  settleBatch,
  validateEntry,
} from './financeCore';
import type { DailySummary, OutboxItem, TransactionItem } from '../types/finance';

test('parseAmount handles Indonesian currency shortcuts and separators', () => {
  assert.equal(parseAmount('25000'), 25000);
  assert.equal(parseAmount('25.000'), 25000);
  assert.equal(parseAmount('25rb'), 25000);
  assert.equal(parseAmount('25k'), 25000);
  assert.equal(parseAmount('Rp 30rb'), 30000);
  assert.equal(parseAmount('1,5jt'), 1500000);
  assert.equal(parseAmount('1.250.000,50'), 1250001);
  assert.equal(parseAmount(''), null);
  assert.ok(Number.isNaN(parseAmount('abc')));
});

test('formatAmountInput adds live Indonesian thousands dots while preserving shorthand', () => {
  assert.equal(formatAmountInput(''), '');
  assert.equal(formatAmountInput('500'), '500');
  assert.equal(formatAmountInput('1500'), '1.500');
  assert.equal(formatAmountInput('150000'), '150.000');
  assert.equal(formatAmountInput('1500000'), '1.500.000');
  assert.equal(formatAmountInput('1.500.00'), '150.000');
  assert.equal(formatAmountInput('0025000'), '25.000');
  assert.equal(formatAmountInput('25rb'), '25rb');
  assert.equal(formatAmountInput('1,5jt'), '1,5jt');
});

test('validateEntry enforces required fields and transfer/saving rules', () => {
  assert.equal(
    validateEntry({
      amount: null,
      category: '',
      type: '',
      wallet: 'BCA',
      goal: '',
      to: '',
      date: '2026-11-28',
      notes: '',
    })?.field,
    'amount',
  );

  assert.equal(
    validateEntry({
      amount: 50000,
      category: 'Transfer',
      type: 'Transfer',
      wallet: 'BCA',
      goal: '',
      to: 'BCA',
      date: '2026-11-28',
      notes: '',
    })?.field,
    'to',
  );

  assert.equal(
    validateEntry({
      amount: 100000,
      category: 'Tabungan',
      type: 'Saving',
      wallet: 'Superbank',
      goal: '',
      to: '',
      date: '2026-11-28',
      notes: '',
    })?.field,
    'goal',
  );

  assert.equal(
    validateEntry({
      amount: 35000,
      category: 'Makan & Minum',
      type: 'Expense',
      wallet: 'Superbank',
      goal: '',
      to: '',
      date: '2026-11-28',
      notes: 'Kopi',
    }),
    null,
  );
});

test('dailyStatus calculates budget, WFH removal, and outbox expenses accurately', () => {
  const daily: DailySummary = {
    start: '2026-11-25',
    end: '2026-12-24',
    today: '2026-11-28',
    note: 'Sisa harian',
    categories: ['Transportasi', 'Makan & Minum'],
    days: [
      {
        date: '2026-11-28',
        budget: 62000,
        spent: 15000,
        saved: 0,
        items: [
          { name: 'Grab (Ngantor)', amount: 32000, category: 'Transportasi', wallet: 'Superbank', ngantor: true },
          { name: 'KRL (Ngantor)', amount: 15000, category: 'Transportasi', wallet: 'Superbank', ngantor: true },
          { name: 'Makan Siang', amount: 15000, category: 'Makan & Minum', wallet: 'Superbank', ngantor: false },
        ],
      },
    ],
  };

  const outbox: OutboxItem[] = [
    {
      clientId: 'c1',
      date: '2026-11-28',
      amount: 10000,
      category: 'Makan & Minum',
      type: 'Expense',
      wallet: 'Cash',
      notes: 'Es teh',
      goal: '',
      to: '',
      createdAt: 1,
      status: 'pending',
      error: '',
    },
  ];

  const normal = dailyStatus(daily, '2026-11-28', outbox, []);
  assert.ok(normal);
  assert.equal(normal.budget, 62000);
  assert.equal(normal.spent, 25000);
  assert.equal(normal.left, 37000);
  assert.equal(normal.canOff, true);

  const wfh = dailyStatus(daily, '2026-11-28', outbox, ['2026-11-28']);
  assert.ok(wfh);
  assert.equal(wfh.budget, 15000);
  assert.equal(wfh.over, 10000);
  assert.equal(wfh.off, true);
});

test('dailyNudge offers today after 19:00 and respects dismissed dates', () => {
  const daily: DailySummary = {
    start: '2026-11-25',
    end: '2026-12-24',
    today: '2026-11-28',
    note: 'Sisa harian',
    categories: ['Makan & Minum'],
    days: [
      {
        date: '2026-11-27',
        budget: 50000,
        spent: 20000,
        saved: 0,
        items: [{ name: 'Makan', amount: 50000, category: 'Makan & Minum', wallet: 'Superbank', ngantor: false }],
      },
      {
        date: '2026-11-28',
        budget: 40000,
        spent: 10000,
        saved: 0,
        items: [{ name: 'Makan', amount: 40000, category: 'Makan & Minum', wallet: 'Superbank', ngantor: false }],
      },
    ],
  };

  const evening = new Date(2026, 10, 28, 20, 0, 0);
  const nudge = dailyNudge(daily, evening, [], [], []);
  assert.deepEqual(nudge, { date: '2026-11-28', amount: 30000, when: 'today' });

  const dismissedToday = dailyNudge(daily, evening, [], [], ['2026-11-28']);
  assert.deepEqual(dismissedToday, { date: '2026-11-27', amount: 30000, when: 'yesterday' });
});

test('settleBatch separates saved/duplicate from errored items', () => {
  const item1: OutboxItem = {
    clientId: 'a',
    date: '2026-11-28',
    amount: 20000,
    category: 'Makan & Minum',
    type: 'Expense',
    wallet: 'Cash',
    notes: '',
    goal: '',
    to: '',
    createdAt: 1,
    status: 'pending',
    error: '',
  };
  const item2: OutboxItem = { ...item1, clientId: 'b', notes: '#gagal' };

  const settled = settleBatch([item1, item2], {
    ok: true,
    results: [
      { clientId: 'a', status: 'saved', ids: ['TX-00001'] },
      { clientId: 'b', status: 'error', ids: [], error: 'Simulasi error' },
    ],
  });

  assert.deepEqual(settled.sent, ['a']);
  assert.equal(settled.failed.length, 1);
  assert.equal(settled.failed[0].item.clientId, 'b');
  assert.equal(settled.failed[0].error, 'Simulasi error');
});

test('formatting, grouping, account helpers, and Excel CSV round-trip', () => {
  assert.equal(formatRp(25000), 'Rp25.000');
  assert.equal(formatRp(25000, '-'), '−Rp25.000');
  assert.equal(formatShort(2400000), 'Rp2,4jt');
  assert.equal(cleanAccount('0812-3456-7890'), '081234567890');
  assert.equal(groupDigits('1234567890'), '1234 5678 90');
  assert.equal(dayLabel('2026-11-28', '2026-11-28'), 'Hari ini');
  assert.equal(dayLabel('2026-11-27', '2026-11-28'), 'Kemarin');

  const txs: TransactionItem[] = [
    {
      id: 'TX-00001',
      date: '2026-11-28',
      type: 'Expense',
      wallet: 'Superbank',
      cat: 'Makan & Minum',
      amount: 35000,
      notes: 'Kopi, roti',
      goal: '',
    },
    {
      id: 'TX-00002',
      date: '2026-11-27',
      type: 'Saving',
      wallet: 'BCA',
      cat: 'Tabungan',
      amount: 500000,
      notes: 'Bulanan',
      goal: 'Dana Darurat',
    },
  ];

  const grouped = groupByDay(txs, '2026-11-28');
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].label, 'Hari ini');

  const csv = exportTransactionsToCsv(txs);
  const parsed = parseImportedCsv(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].notes, 'Kopi, roti');
  assert.equal(parsed[1].goal, 'Dana Darurat');
});
