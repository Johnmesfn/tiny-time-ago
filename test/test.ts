import { test } from 'node:test';
import { strictEqual, throws } from 'node:assert';
import timeAgoDefault, { timeAgo } from '../dist/index.js';

test('exports both named and default timeAgo', () => {
    strictEqual(timeAgo, timeAgoDefault);
});

test('formats seconds ago correctly', () => {
    const tenSecondsAgo = Date.now() - 10 * 1000;
    strictEqual(timeAgo(tenSecondsAgo), '10 seconds ago');
});

test('formats minutes ago correctly', () => {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    strictEqual(timeAgo(fiveMinutesAgo), '5 minutes ago');
});

test('formats hours ago correctly', () => {
    const threeHoursAgo = Date.now() - 3 * 3600 * 1000;
    strictEqual(timeAgo(threeHoursAgo), '3 hours ago');
});

test('formats days in the future correctly', () => {
    const twoDaysFuture = Date.now() + 2 * 86400 * 1000;
    strictEqual(timeAgo(twoDaysFuture), 'in 2 days');
});

test('handles Date objects', () => {
    const date = new Date(Date.now() - 60000);
    strictEqual(timeAgo(date), '1 minute ago');
});

test('handles ISO date strings', () => {
    const now = new Date('2026-01-02T12:00:00Z');
    const past = '2026-01-02T11:00:00Z';
    strictEqual(timeAgo(past, { now }), '1 hour ago');
});

test('supports deterministic custom reference time via `now`', () => {
    const fixedNow = new Date('2026-06-15T12:00:00Z');
    const threeWeeksAgo = new Date('2026-05-25T12:00:00Z');
    strictEqual(timeAgo(threeWeeksAgo, { now: fixedNow }), '3 weeks ago');
});

test('supports different locales', () => {
    const fixedNow = new Date('2026-01-02T12:00:00Z');
    const yesterday = new Date('2026-01-01T12:00:00Z');

    strictEqual(timeAgo(yesterday, 'es', { now: fixedNow }), 'ayer');
    strictEqual(timeAgo(yesterday, { locale: 'fr', now: fixedNow }), 'hier');
});

test('supports style option (short, narrow)', () => {
    const fixedNow = new Date('2026-01-01T12:10:00Z');
    const past = new Date('2026-01-01T12:00:00Z');

    strictEqual(timeAgo(past, { style: 'narrow', now: fixedNow }), '10m ago');
});

test('efficiently formats thousands of dates using cached formatter', () => {
    const now = Date.now();
    for (let i = 0; i < 5000; i++) {
        strictEqual(typeof timeAgo(now - i * 1000), 'string');
    }
});

test('throws on invalid date values', () => {
    throws(() => timeAgo('not-a-date'), RangeError);
    throws(() => timeAgo(new Date('invalid')), RangeError);
    // @ts-expect-error testing invalid argument type
    throws(() => timeAgo(null), TypeError);
});
