"use client";

import { useLayoutEffect } from "react";

/**
 * Translates interface text that is not yet in the message catalogues (inner page bodies,
 * dashboards, tables, buttons) using an English → language dictionary.
 *
 * It rewrites text nodes and the placeholder / aria-label / title attributes in place, and keeps
 * watching for text React renders later. Numbers are matched through "#" placeholders, so
 * "5 awaiting response" uses the entry for "# awaiting response". Anything inside
 * [translate="no"], inputs, code or the editor is left untouched, and so is text with no entry
 * (people's names, references, record titles).
 */
type Dict = Record<string, string>;

const loaders: Record<string, () => Promise<{ default: Dict }>> = {
  am: () => import("@/i18n/dict/am.json"),
  om: () => import("@/i18n/dict/om.json"),
};

const ATTRS = ["placeholder", "aria-label", "title"] as const;
const SKIP = "script,style,code,pre,textarea,[translate=no],[contenteditable=true],.ProseMirror";
const NUM = /\d[\d,.]*/g;

/** One phrase: exact entry, lower-case form, trailing punctuation, or a number template. */
function phrase(dict: Dict, text: string): string | null {
  const hit = dict[text] ?? (/^[a-z]/.test(text) ? dict[text[0].toUpperCase() + text.slice(1)] : undefined);
  if (hit) return hit;
  // Trailing arrow, colon or ellipsis kept as typed: "Details →", "Role:"
  const tail = text.match(/^(.*?)(\s*(?:→|:|…|\.\.\.|·|—))$/);
  if (tail && tail[1] && tail[1] !== text) {
    const inner = phrase(dict, tail[1]);
    if (inner) return inner + tail[2];
  }
  const head = text.match(/^((?:→|:|·)\s*)(.+)$/);
  if (head) {
    const inner = phrase(dict, head[2]);
    if (inner) return head[1] + inner;
  }
  // Numbers as placeholders: "5 awaiting response" → entry "# awaiting response"
  if (/\d/.test(text)) {
    const nums = text.match(NUM) ?? [];
    const tpl = dict[text.replace(NUM, "#")];
    if (tpl) {
      let i = 0;
      return tpl.replace(/#/g, () => nums[i++] ?? "#");
    }
    // Dates and times: every word is a month, weekday or unit ("17 Dec 2026", "2 d ago")
    const words = text.match(/[A-Za-z]+/g) ?? [];
    if (words.length && words.every((w) => dict["@w:" + w])) {
      return text.replace(/[A-Za-z]+/g, (w) => dict["@w:" + w]);
    }
  }
  return null;
}

/** Labels joined by separators ("North · Phase 1", "Officer — Finance: Read") translate part by part. */
const SEP = /(\s+·\s+|\s+—\s+|\s+–\s+|:\s+|,\s+|\s+→\s+)/;

function lookup(dict: Dict, raw: string): string | null {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text || !/[A-Za-z]{2}/.test(text)) return null;
  const whole = phrase(dict, text);
  if (whole) return whole;
  if (!SEP.test(text)) return null;
  let changed = false;
  const out = text
    .split(SEP)
    .map((part, i) => {
      if (i % 2 === 1 || !/[A-Za-z]{2}/.test(part)) return part;
      const t = phrase(dict, part.trim());
      if (t) changed = true;
      return t ?? part;
    })
    .join("");
  return changed ? out : null;
}

/** What we last wrote into each node, so our own writes are not translated twice. */
const written = new WeakMap<Node, string>();
const cache = new Map<string, string | null>();
function lookupC(dict: Dict, s: string) {
  if (!cache.has(s)) cache.set(s, lookup(dict, s));
  return cache.get(s) ?? null;
}

function translateText(node: Text, dict: Dict) {
  const cur = node.nodeValue ?? "";
  if (written.get(node) === cur) return;
  const out = lookupC(dict, cur);
  if (out == null) return;
  const next = (cur.match(/^\s*/)?.[0] ?? "") + out + (cur.match(/\s*$/)?.[0] ?? "");
  written.set(node, next);
  if (next !== cur) node.nodeValue = next;
}

function translateEl(el: Element, dict: Dict) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const key = `data-tr-${a}`;
    const prevSrc = el.getAttribute(key);
    // Our own earlier write: leave it. Otherwise the current value is fresh English.
    if (prevSrc && lookupC(dict, prevSrc) === v) continue;
    const out = lookupC(dict, v);
    if (out && out !== v) {
      el.setAttribute(key, v);
      el.setAttribute(a, out);
    }
  }
}

function walk(root: Node, dict: Dict) {
  if (root.nodeType === Node.TEXT_NODE) {
    const p = root.parentElement;
    if (p && !p.closest(SKIP)) translateText(root as Text, dict);
    return;
  }
  if (!(root instanceof Element) || root.closest(SKIP)) return;
  translateEl(root, dict);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n instanceof Element && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) translateText(n as Text, dict);
    else translateEl(n as Element, dict);
  }
}

export function PageTranslator({ locale }: { locale: string }) {
  useLayoutEffect(() => {
    const load = loaders[locale];
    if (!load) return;
    let obs: MutationObserver | undefined;
    let cancelled = false;
    load().then(({ default: dict }) => {
      if (cancelled) return;
      cache.clear();
      walk(document.body, dict);
      obs = new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === "characterData") walk(m.target, dict);
          else if (m.type === "attributes") { if (m.target instanceof Element) translateEl(m.target, dict); }
          else m.addedNodes.forEach((n) => walk(n, dict));
        }
      });
      obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    });
    return () => {
      cancelled = true;
      obs?.disconnect();
    };
  }, [locale]);
  return null;
}
