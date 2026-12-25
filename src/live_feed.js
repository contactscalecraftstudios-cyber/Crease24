// Real Live Cricket Match Feed — fetches ESPNcricinfo public RSS livescores
// Zero hardcoded fake matches! Reads ./live-matches.json (updated by GitHub Actions)
// and supports manual live refresh via CORS proxy when online.

import { TEAMS } from './data.js';

const TEAM_ALIASES = {
  india: 'IND', ind: 'IND',
  australia: 'AUS', aus: 'AUS',
  england: 'ENG', eng: 'ENG',
  'south africa': 'SA', rsa: 'SA', sa: 'SA',
  'new zealand': 'NZ', nz: 'NZ',
  pakistan: 'PAK', pak: 'PAK',
  'sri lanka': 'SL', sl: 'SL',
  bangladesh: 'BAN', ban: 'BAN',
  afghanistan: 'AFG', afg: 'AFG',
  'west indies': 'WI', wi: 'WI',
  mumbai: 'MUM', chennai: 'CHE', bengaluru: 'BLR', bangalore: 'BLR',
  kolkata: 'KOL', hyderabad: 'HYD', delhi: 'DEL', rajasthan: 'RAJ',
  punjab: 'PUN', lucknow: 'LCK', gujarat: 'GUJ'
};

function mapTeamId(name = '') {
  const low = name.toLowerCase();
  for (const [k, id] of Object.entries(TEAM_ALIASES)) {
    if (low.includes(k)) return id;
  }
  return null;
}

export function parseRssXml(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const items = Array.from(doc.querySelectorAll('item')).slice(0, 12);
  return items.map((it) => {
    const title = (it.querySelector('title')?.textContent || '').trim();
    const desc = (it.querySelector('description')?.textContent || '').trim();
    const link = (it.querySelector('link')?.textContent || '').trim();
    const parts = title.split(/\s+v\s+|\s+vs\s+/i);
    const leftName = parts[0]?.replace(/\d[\d/\s.*()&-]*$/, '').trim() || title;
    const rightName = parts[1]?.replace(/\d[\d/\s.*()&-]*$/, '').trim() || '';
    const teamAId = mapTeamId(leftName);
    const teamBId = mapTeamId(rightName);
    const isTest = /\bday\b|\bsession\b|\btrail\b|\blead\b|\binnings\b|\bstumps\b/i.test(title + ' ' + desc);
    return {
      title,
      desc,
      link,
      teamAName: leftName,
      teamBName: rightName,
      teamAId: teamAId && TEAMS.some((t) => t.id === teamAId) ? teamAId : null,
      teamBId: teamBId && TEAMS.some((t) => t.id === teamBId) ? teamBId : null,
      isTest,
      isLive: /\*|live|day\s+\d|need|trail|lead|opt/i.test(title + ' ' + desc)
    };
  }).filter((m) => m.title && !/no match in progress/i.test(m.title));
}

export async function fetchLiveMatches(forceRemote = false) {
  // 1) Try our repo's auto-updated ./live-matches.json (zero CORS, works offline inside APK!)
  if (!forceRemote) {
    try {
      const r = await fetch('./live-matches.json', { cache: 'no-store' });
      if (r.ok) {
        const data = await r.json();
        if (Array.isArray(data.matches) && data.matches.length) {
          return { source: 'live-json', updatedAt: data.updatedAt, matches: data.matches };
        }
      }
    } catch {}
  }

  // 2) Live fetch directly from ESPNcricinfo public RSS via CORS proxy (3.5s timeout)
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const rssUrl = 'https://static.cricinfo.com/rss/livescores.xml';
    const res = await fetch('https://api.allorigins.win/raw?url=' + encodeURIComponent(rssUrl), {
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const xml = await res.text();
    const matches = parseRssXml(xml);
    return { source: 'cricinfo-rss', updatedAt: new Date().toISOString(), matches };
  } catch (e) {
    clearTimeout(timer);
    return { source: 'offline', updatedAt: null, matches: [], error: String(e?.message || 'Offline') };
  }
}
