'use client';

import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { useMessages } from '@/lib/i18n/useMessages';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { cn } from '@/lib/utils';

export interface NewsItem {
    /** "2026-07" or "2026-07-15"; anything else is printed as written. */
    date: string;
    content: string;
}

interface NewsProps {
    /** Newest first: the first item is the one the timeline picks out. */
    items: NewsItem[];
    title?: string;
}

const DATE_PATTERN = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/;

/** A date as the timeline prints it: "2026-07" becomes "Jul 2026", "2026-07-15" becomes "Jul 15, 2026". */
function formatDate(date: string, locale: string): string {
    const match = DATE_PATTERN.exec(date);
    if (!match) return date;

    const [, year, month, day] = match;
    try {
        return new Intl.DateTimeFormat(locale, {
            year: 'numeric',
            month: 'short',
            ...(day ? { day: 'numeric' } : {}),
            timeZone: 'UTC',
        }).format(new Date(Date.UTC(Number(year), Number(month) - 1, Number(day ?? 1))));
    } catch {
        return date;
    }
}

/** The message, with whatever it quotes (the title of a paper) set a shade stronger than the words around it. */
function Message({ text }: { text: string }) {
    return (
        <>
            {text.split(/(“[^”]*”)/).map((part, index) =>
                part.startsWith('“')
                    ? <span key={index} className="news-timeline__quote">{part}</span>
                    : <Fragment key={index}>{part}</Fragment>
            )}
        </>
    );
}

/**
 * The news of the home page as a timeline: dates on the left, a rail of dots, the messages
 * on the right, with the newest item picked out. Its look is in globals.css, under
 * "News timeline".
 */
export default function News({ items, title }: NewsProps) {
    const messages = useMessages();
    const locale = useLocaleStore((state) => state.locale);
    const resolvedTitle = title || messages.home.news;

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
        >
            <h2 className="text-2xl font-serif font-bold text-primary mb-4">{resolvedTitle}</h2>
            <ol className="news-timeline">
                {items.map((item, index) => {
                    const latest = index === 0;
                    const date = String(item.date).trim();

                    return (
                        <li key={index} className={cn('news-timeline__item', latest && 'news-timeline__item--latest')}>
                            <div className="news-timeline__date text-xs tabular-nums whitespace-nowrap text-neutral-500">
                                <time dateTime={DATE_PATTERN.test(date) ? date : undefined}>{formatDate(date, locale)}</time>
                                {latest && <span className="news-timeline__tag">{messages.home.latest}</span>}
                            </div>
                            <span className="news-timeline__rail" aria-hidden="true" />
                            <p className="news-timeline__body text-sm text-neutral-600">
                                <Message text={item.content} />
                            </p>
                        </li>
                    );
                })}
            </ol>
        </motion.section>
    );
}
