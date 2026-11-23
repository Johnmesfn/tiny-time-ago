export type TimeAgoUnit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

export interface TimeAgoOptions extends Intl.RelativeTimeFormatOptions {
    /**
     * Optional BCP 47 language tag (e.g. 'en', 'es', 'fr', 'zh-CN').
     * Defaults to 'en' if not specified.
     */
    locale?: string;
    /**
     * The reference time to calculate the relative difference from.
     * Defaults to Date.now().
     */
    now?: Date | number | string;
}

const CUTOFFS: { max: number; unit: TimeAgoUnit; divisor: number }[] = [
    { max: 60, unit: 'second', divisor: 1 },
    { max: 3600, unit: 'minute', divisor: 60 },
    { max: 86400, unit: 'hour', divisor: 3600 },
    { max: 604800, unit: 'day', divisor: 86400 },
    { max: 2592000, unit: 'week', divisor: 604800 },
    { max: 31536000, unit: 'month', divisor: 2592000 },
    { max: Infinity, unit: 'year', divisor: 31536000 },
];

const MAX_CACHE_SIZE = 100;
const formatterCache = new Map<string, Intl.RelativeTimeFormat>();

function getFormatter(locale: string, options: Intl.RelativeTimeFormatOptions): Intl.RelativeTimeFormat {
    const key = `${locale}:${options.numeric ?? 'auto'}:${options.style ?? 'long'}:${options.localeMatcher ?? 'best fit'}`;
    let rtf = formatterCache.get(key);
    if (!rtf) {
        if (formatterCache.size >= MAX_CACHE_SIZE) {
            const firstKey = formatterCache.keys().next().value;
            if (firstKey !== undefined) {
                formatterCache.delete(firstKey);
            }
        }
        rtf = new Intl.RelativeTimeFormat(locale, options);
        formatterCache.set(key, rtf);
    }
    return rtf;
}

/**
 * Format a past or future date/timestamp into human-readable relative time (e.g. "5 minutes ago", "in 2 days").
 * Zero-dependency, backed by native `Intl.RelativeTimeFormat`.
 *
 * @param date - Date instance, timestamp in milliseconds, or ISO date string
 * @param localeOrOptions - BCP 47 locale string (e.g. 'en', 'es') or options object
 * @param options - Additional options when locale is passed as 2nd argument
 * @returns Human-readable relative time string
 */
export function timeAgo(
    date: Date | number | string,
    localeOrOptions?: string | TimeAgoOptions,
    options?: TimeAgoOptions
): string {
    let locale = 'en';
    let opts: TimeAgoOptions = { numeric: 'auto' };

    if (typeof localeOrOptions === 'string') {
        locale = localeOrOptions;
        if (options) {
            opts = { ...opts, ...options };
        }
    } else if (localeOrOptions && typeof localeOrOptions === 'object') {
        const { locale: optLocale, ...rest } = localeOrOptions;
        if (optLocale) locale = optLocale;
        opts = { ...opts, ...rest };
    }

    const { now = Date.now(), ...rtfOptions } = opts;
    const nowMs = typeof now === 'number'
        ? now
        : (now instanceof Date ? now.getTime() : new Date(now).getTime());

    let timeMs: number;
    if (typeof date === 'number') {
        timeMs = date;
    } else if (typeof date === 'string') {
        timeMs = new Date(date).getTime();
    } else if (date instanceof Date) {
        timeMs = date.getTime();
    } else {
        throw new TypeError('Invalid date: expected a Date instance, timestamp number, or date string.');
    }

    if (Number.isNaN(timeMs) || Number.isNaN(nowMs)) {
        throw new RangeError('Invalid date or timestamp value.');
    }

    const deltaSeconds = Math.round((timeMs - nowMs) / 1000);
    const absSeconds = Math.abs(deltaSeconds);
    const rtf = getFormatter(locale, rtfOptions);

    for (const { max, unit, divisor } of CUTOFFS) {
        if (absSeconds < max) {
            const value = Math.round(deltaSeconds / divisor);
            return rtf.format(value, unit);
        }
    }

    return rtf.format(Math.round(deltaSeconds / 31536000), 'year');
}

export default timeAgo;
