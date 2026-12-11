import type { Category, ItemRecord } from './types';
import { csvCell, escapeHtml } from './util';

export type ArchiveFormat = 'json' | 'csv' | 'html';

/** Who made the export, shown in the files ("Uninstagram by …"). */
export interface ExportCredit {
  text: string;
  url: string;
}

export function archiveToJson(records: ItemRecord[], credit?: ExportCredit): string {
  return JSON.stringify({
    exportedWith: credit ? `${credit.text} (${credit.url})` : undefined,
    exportedAt: new Date().toISOString(),
    count: records.length,
    items: records,
  }, null, 2);
}

export function archiveToCsv(records: ItemRecord[]): string {
  const header = ['category', 'key', 'timestamp', 'where', 'account', 'text', 'kind', 'url', 'media_id', 'user_id', 'status'];
  const rows = records.map(r => [
    r.category, r.key, r.timestamp, r.where, r.owner, r.text, r.kind ?? '', r.url ?? '', r.mediaId ?? '', r.userId ?? '', r.status,
  ].map(csvCell).join(','));
  // BOM so Excel opens accents correctly.
  return `﻿${header.join(',')}\n${rows.join('\n')}`;
}

const safeHref = (u: string | null) => (u && /^https:\/\//i.test(u) ? escapeHtml(u) : null);

export function archiveToHtml(records: ItemRecord[], title: string, labels: Record<Category, string>, credit?: ExportCredit): string {
  const groups = new Map<string, ItemRecord[]>();
  for (const r of records) {
    const key = `${labels[r.category] ?? r.category} — ${r.where}`;
    const list = groups.get(key) ?? [];
    list.push(r);
    groups.set(key, list);
  }
  const sections = [...groups].map(([where, list]) => {
    const items = [...list]
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map(r => {
        const href = safeHref(r.url);
        const when = r.timestamp ? `<time>${escapeHtml(new Date(r.timestamp).toLocaleString())}</time>` : '';
        const who = r.owner ? `<b>@${escapeHtml(r.owner)}</b>` : '';
        const text = escapeHtml(r.text).replace(/\n/g, '<br>') || '<i>—</i>';
        return `<div class="it">${when}${who}<p>${text}</p>${href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${href}</a>` : ''}</div>`;
      }).join('\n');
    return `<section><h2>${escapeHtml(where)} <small>${list.length}</small></h2>${items}</section>`;
  }).join('\n');

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title><style>
body{margin:0;background:#000;color:#f5f5f5;font:15px/1.45 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:24px 16px}h1{font-size:22px}
h2{font-size:16px;margin:28px 0 8px;border-bottom:1px solid #262626;padding-bottom:6px}
small{color:#a8a8a8;font-weight:400}.it{padding:8px 12px;border-radius:8px}.it:hover{background:#121212}
time{color:#a8a8a8;font-size:12px;margin-right:8px}p{margin:2px 0;white-space:pre-wrap;word-wrap:break-word}
a{color:#4cb5f9;font-size:13px;word-break:break-all}footer{margin-top:40px;padding-top:14px;border-top:1px solid #262626;color:#a8a8a8;font-size:13px}
</style></head><body><main><h1>${escapeHtml(title)}</h1><p>${records.length} · ${escapeHtml(new Date().toLocaleString())}</p>
${sections}${credit ? `<footer>Export : <a href="${escapeHtml(credit.url)}" target="_blank" rel="noopener">${escapeHtml(credit.text)}</a></footer>` : ''}</main></body></html>`;
}
