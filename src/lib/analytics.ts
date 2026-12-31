export type TrackMetric =
  | 'views'
  | 'vcard_downloads'
  | 'wa_clicks'
  | 'qr_opens'
  | 'bank_opens'
  | 'service_quotes'
  | 'lead_submits';

const ALLOWED_METRICS: Record<TrackMetric, string> = {
  views: 'views',
  vcard_downloads: 'vcard_downloads',
  wa_clicks: 'wa_clicks',
  qr_opens: 'qr_opens',
  bank_opens: 'bank_opens',
  service_quotes: 'service_quotes',
  lead_submits: 'lead_submits',
};

export interface CardMetrics {
  views: number;
  vcardDownloads: number;
  waClicks: number;
  qrOpens: number;
  bankOpens: number;
  serviceQuotes: number;
  leadSubmits: number;
  totalInteractions: number;
}

export interface DailySeriesPoint {
  day: string;
  shortLabel: string;
  views: number;
  interactions: number;
}

export interface GlobalStatsSummary {
  today: CardMetrics;
  last7: CardMetrics;
  last30: CardMetrics;
  period: CardMetrics;
  periodDays: number | 'all';
  series14: DailySeriesPoint[];
}

export function isValidMetric(raw: string): raw is TrackMetric {
  return raw in ALLOWED_METRICS;
}

function getIsoDay(offsetDays = 0): string {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function formatShortDay(isoDay: string): string {
  const [, month, day] = isoDay.split('-');
  return `${Number(day)}/${Number(month)}`;
}

function emptyMetrics(): CardMetrics {
  return {
    views: 0,
    vcardDownloads: 0,
    waClicks: 0,
    qrOpens: 0,
    bankOpens: 0,
    serviceQuotes: 0,
    leadSubmits: 0,
    totalInteractions: 0,
  };
}

function sumRowToMetrics(
  row: {
    views?: number | null;
    vcard_downloads?: number | null;
    wa_clicks?: number | null;
    qr_opens?: number | null;
    bank_opens?: number | null;
    service_quotes?: number | null;
    lead_submits?: number | null;
  } | null
): CardMetrics {
  if (!row) return emptyMetrics();
  const views = Number(row.views ?? 0);
  const vcardDownloads = Number(row.vcard_downloads ?? 0);
  const waClicks = Number(row.wa_clicks ?? 0);
  const qrOpens = Number(row.qr_opens ?? 0);
  const bankOpens = Number(row.bank_opens ?? 0);
  const serviceQuotes = Number(row.service_quotes ?? 0);
  const leadSubmits = Number(row.lead_submits ?? 0);
  return {
    views,
    vcardDownloads,
    waClicks,
    qrOpens,
    bankOpens,
    serviceQuotes,
    leadSubmits,
    totalInteractions: vcardDownloads + waClicks + qrOpens + bankOpens + serviceQuotes + leadSubmits,
  };
}

async function initStatsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS card_stats_daily (
        card_id INTEGER NOT NULL,
        day TEXT NOT NULL,
        views INTEGER NOT NULL DEFAULT 0,
        vcard_downloads INTEGER NOT NULL DEFAULT 0,
        wa_clicks INTEGER NOT NULL DEFAULT 0,
        qr_opens INTEGER NOT NULL DEFAULT 0,
        bank_opens INTEGER NOT NULL DEFAULT 0,
        service_quotes INTEGER NOT NULL DEFAULT 0,
        lead_submits INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (card_id, day)
      )`
    )
    .run();
}

async function withStatsTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initStatsTable(db);
      return fn();
    }
    throw error;
  }
}

export async function incrementCardMetric(
  db: D1Database,
  cardId: number,
  metric: TrackMetric
): Promise<void> {
  if (!Number.isFinite(cardId) || cardId <= 0) return;
  const col = ALLOWED_METRICS[metric];
  if (!col) return;
  const day = getIsoDay(0);

  await withStatsTable(db, async () => {
    await db
      .prepare(
        `INSERT INTO card_stats_daily (card_id, day, ${col})
         VALUES (?, ?, 1)
         ON CONFLICT(card_id, day) DO UPDATE SET ${col} = ${col} + 1`
      )
      .bind(cardId, day)
      .run();
  });
}

export async function deleteCardStats(db: D1Database, cardId: number): Promise<void> {
  await withStatsTable(db, async () => {
    await db.prepare('DELETE FROM card_stats_daily WHERE card_id = ?').bind(cardId).run();
  });
}

interface RawStatRow {
  card_id?: number;
  day?: string;
  views: number | null;
  vcard_downloads: number | null;
  wa_clicks: number | null;
  qr_opens: number | null;
  bank_opens: number | null;
  service_quotes: number | null;
  lead_submits: number | null;
}

export async function getGlobalStats(
  db: D1Database,
  rangeDays: 7 | 30 | 90 | 'all' = 30
): Promise<GlobalStatsSummary> {
  const todayStr = getIsoDay(0);
  const start7Str = getIsoDay(-6);
  const start14Str = getIsoDay(-13);
  const start30Str = getIsoDay(-29);
  const queryStartStr =
    rangeDays === 'all' ? '1970-01-01' : getIsoDay(-(Math.max(30, rangeDays) - 1));
  const periodStartStr =
    rangeDays === 'all' ? '1970-01-01' : getIsoDay(-(rangeDays - 1));

  const dailyRows = await withStatsTable(db, async () => {
    const { results } = await db
      .prepare(
        `SELECT
          day,
          SUM(views) AS views,
          SUM(vcard_downloads) AS vcard_downloads,
          SUM(wa_clicks) AS wa_clicks,
          SUM(qr_opens) AS qr_opens,
          SUM(bank_opens) AS bank_opens,
          SUM(service_quotes) AS service_quotes,
          SUM(lead_submits) AS lead_submits
        FROM card_stats_daily
        WHERE day >= ?
        GROUP BY day
        ORDER BY day ASC`
      )
      .bind(queryStartStr)
      .all<RawStatRow>();
    return results ?? [];
  });

  const today = emptyMetrics();
  const last7 = emptyMetrics();
  const last30 = emptyMetrics();
  const period = emptyMetrics();
  const byDay = new Map<string, DailySeriesPoint>();

  for (let i = -13; i <= 0; i++) {
    const day = getIsoDay(i);
    byDay.set(day, { day, shortLabel: formatShortDay(day), views: 0, interactions: 0 });
  }

  for (const row of dailyRows) {
    const day = row.day ?? '';
    const m = sumRowToMetrics(row);

    if (day >= periodStartStr) addInto(period, m);
    if (day >= start30Str) addInto(last30, m);
    if (day >= start7Str) addInto(last7, m);
    if (day === todayStr) addInto(today, m);

    if (day >= start14Str && byDay.has(day)) {
      byDay.set(day, {
        day,
        shortLabel: formatShortDay(day),
        views: m.views,
        interactions: m.totalInteractions,
      });
    }
  }

  return {
    today,
    last7,
    last30,
    period,
    periodDays: rangeDays,
    series14: Array.from(byDay.values()),
  };
}

function addInto(target: CardMetrics, src: CardMetrics): void {
  target.views += src.views;
  target.vcardDownloads += src.vcardDownloads;
  target.waClicks += src.waClicks;
  target.qrOpens += src.qrOpens;
  target.bankOpens += src.bankOpens;
  target.serviceQuotes += src.serviceQuotes;
  target.leadSubmits += src.leadSubmits;
  target.totalInteractions += src.totalInteractions;
}

export async function getStatsByCardMap(
  db: D1Database,
  days: number | 'all' = 30
): Promise<Map<number, CardMetrics>> {
  const startStr = days === 'all' ? '1970-01-01' : getIsoDay(-(Math.max(1, days) - 1));
  const rows = await withStatsTable(db, async () => {
    const { results } = await db
      .prepare(
        `SELECT
          card_id,
          SUM(views) AS views,
          SUM(vcard_downloads) AS vcard_downloads,
          SUM(wa_clicks) AS wa_clicks,
          SUM(qr_opens) AS qr_opens,
          SUM(bank_opens) AS bank_opens,
          SUM(service_quotes) AS service_quotes,
          SUM(lead_submits) AS lead_submits
        FROM card_stats_daily
        WHERE day >= ?
        GROUP BY card_id`
      )
      .bind(startStr)
      .all<RawStatRow>();
    return results ?? [];
  });

  const map = new Map<number, CardMetrics>();
  for (const row of rows) {
    if (typeof row.card_id === 'number') {
      map.set(row.card_id, sumRowToMetrics(row));
    }
  }
  return map;
}
