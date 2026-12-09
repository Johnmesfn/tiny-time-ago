# @johnmesfn/tiny-time-ago

[![CI](https://github.com/Johnmesfn/tiny-time-ago/actions/workflows/ci.yml/badge.svg)](https://github.com/Johnmesfn/tiny-time-ago/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@johnmesfn/tiny-time-ago.svg)](https://www.npmjs.com/package/@johnmesfn/tiny-time-ago)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

A tiny, zero-dependency relative time formatter using native browser and Node.js `Intl.RelativeTimeFormat` APIs.

## Highlights

- **Zero dependencies**: Weighs less than 1 kB minified.
- **Native internationalization**: Powered by `Intl.RelativeTimeFormat` with support for all standard BCP 47 locales.
- **Flexible inputs**: Accepts `Date` objects, epoch timestamps (milliseconds), or ISO date strings.
- **Customizable**: Supports short/narrow formatting styles and custom reference times for deterministic tests.
- **Modern TypeScript & ESM**: Full type definitions included out of the box.

## Installation

```bash
npm install @johnmesfn/tiny-time-ago
```

## Quick Start

```typescript
import { timeAgo } from '@johnmesfn/tiny-time-ago';

// Past dates
timeAgo(Date.now() - 1000 * 30); // "30 seconds ago"
timeAgo(Date.now() - 1000 * 60 * 15); // "15 minutes ago"
timeAgo(new Date(Date.now() - 1000 * 3600 * 4)); // "4 hours ago"

// Future dates
timeAgo(Date.now() + 1000 * 86400 * 2); // "in 2 days"

// Default import is also supported
import timeAgo from '@johnmesfn/tiny-time-ago';
```

## Internationalization (Locales)

Pass any BCP 47 language tag as the second argument:

```typescript
timeAgo(yesterday, 'es'); // "ayer"
timeAgo(yesterday, 'fr'); // "hier"
timeAgo(yesterday, 'de'); // "gestern"
```

## Options

You can pass options directly or alongside a locale:

```typescript
// Narrow style (e.g. "5m ago")
timeAgo(Date.now() - 1000 * 60 * 5, { style: 'narrow' });

// Fixed reference point (useful for testing or server rendering)
timeAgo('2026-01-01', { now: new Date('2026-01-03') }); // "2 days ago"
```

## License

MIT © Yohannes Mesfin
