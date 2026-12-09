import { PRACTICE_AREAS, type NavLink } from '../data/site';

export const NOT_PRACTICE_PAGES = ['about-us', 'contact-us', 'wills-and-estates/get-started-today'];

type Link = { label: string; href: string };

export type Part =
  | { role: 'hero'; headings: string[]; texts: string[]; buttons: Link[] }
  | { role: 'cta'; eyebrow?: string; headings: string[]; texts: string[]; button: Link }
  | { role: 'band'; heading: string; numbered: boolean; items: { heading: string; text?: string }[] }
  | { role: 'faq'; heading: string; items: { title: string; html: string }[] }
  | { role: 'insights'; heading: string; button?: Link; slugs: string[] }
  | { role: 'raw'; section: any };

const widgets = (node: any, out: any[] = []): any[] => {
  for (const col of node.columns ?? []) {
    for (const it of col.items ?? []) {
      if (it.type === 'section') widgets(it, out);
      else out.push(it);
    }
  }
  return out;
};

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
const html = (list: any[], type: string) => list.filter((w) => w.type === type).map((w) => w.html as string);
const buttons = (list: any[]) => list.filter((w) => w.type === 'button' && w.href).map((w) => ({ label: w.label, href: w.href }));

export function toParts(sections: any[]): Part[] {
  return sections.map((section, i): Part => {
    const ws = widgets(section);
    const types = new Set(ws.map((w) => w.type));
    const headings = html(ws, 'heading');

    if (i === 0) return { role: 'hero', headings, texts: html(ws, 'text'), buttons: buttons(ws) };

    if (types.has('posts')) {
      const posts = ws.find((w) => w.type === 'posts');
      return { role: 'insights', heading: headings[0] ?? '', button: buttons(ws)[0], slugs: posts.slugs ?? [] };
    }

    const accordion = ws.find((w) => w.type === 'accordion');
    if (accordion && types.size === 2 && /Frequently Asked/i.test(headings[0] ?? '')) {
      return { role: 'faq', heading: headings[0], items: accordion.items };
    }

    const onlyCopy = [...types].every((t) => ['heading', 'text', 'button'].includes(t));
    const btns = buttons(ws);
    if (onlyCopy && btns.length === 1 && html(ws, 'text').length <= 1) {
      const eyebrow = headings.length > 1 && headings[0].includes('<mark>') ? strip(headings[0]) : undefined;
      const rest = eyebrow ? headings.slice(1) : headings;
      const long = (h: string, k: number) => k > 0 && strip(h).length > 90;
      return {
        role: 'cta',
        eyebrow,
        headings: rest.filter((h, k) => !long(h, k)),
        texts: [...rest.filter((h, k) => long(h, k)).map((h) => `<p>${h}</p>`), ...html(ws, 'text')],
        button: btns[0],
      };
    }

    const title = headings[0] ?? '';
    if ([...types].every((t) => ['heading', 'icon', 'text'].includes(t)) && /why|step|process|how it works/i.test(strip(title))) {
      const items: { heading: string; text?: string }[] = [];
      for (const w of ws.slice(ws.findIndex((x) => x.type === 'heading') + 1)) {
        if (w.type === 'heading') items.push({ heading: w.html });
        else if (w.type === 'text' && items.length) items[items.length - 1].text = w.html;
      }
      if (items.length >= 2) return { role: 'band', heading: title, numbered: /step|process|how it works/i.test(strip(title)), items };
    }

    return { role: 'raw', section: groupIconItems(section) };
  });
}

// A column listing several services (icon, heading, text, icon, …) gets one card per service.
function groupIconItems(node: any): any {
  if (!node.columns) return node;
  return { ...node, columns: node.columns.map((col: any) => ({ ...col, items: groupList(col.items ?? []) })) };
}

function groupList(list: any[]): any[] {
  const items = list.map((it) => {
    if (it.type === 'section') return groupIconItems(it);
    if (it.type === 'tabs') return { ...it, tabs: it.tabs.map((t: any) => ({ ...t, items: groupList(t.items ?? []) })) };
    return it;
  });
  if (items.filter((it) => it.type === 'icon').length < 2) return items;
  const out: any[] = [];
  let group: any[] | null = null;
  for (const it of items) {
    if (it.type === 'icon') {
      group = [it];
      out.push({ type: 'section', inner: true, id: `${it.id}-g`, cls: ['pa-group'], columns: [{ id: `${it.id}-gc`, width: 100, items: group }] });
    } else if (group) group.push(it);
    else out.push(it);
  }
  return out;
}

export function breadcrumb(id: string): NavLink[] {
  const href = `/${id}/`;
  for (const area of PRACTICE_AREAS) {
    if (area.href === href) return [];
    if (area.children?.some((c) => c.href === href)) return [{ label: area.label, href: area.href }];
  }
  return [];
}
