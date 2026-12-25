import fs from 'node:fs';

const TEAM_ALIASES = {
  india: 'IND', australia: 'AUS', england: 'ENG', 'south africa': 'SA',
  'new zealand': 'NZ', pakistan: 'PAK', 'sri lanka': 'SL', bangladesh: 'BAN',
  afghanistan: 'AFG', 'west indies': 'WI', mumbai: 'MUM', chennai: 'CHE',
  bengaluru: 'BLR', bangalore: 'BLR', kolkata: 'KOL', hyderabad: 'HYD',
  delhi: 'DEL', rajasthan: 'RAJ', punjab: 'PUN', lucknow: 'LCK', gujarat: 'GUJ'
};

const decode = (s = '') => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&#39;/g, "'")
  .replace(/&quot;/g, '"')
  .trim();

const tag = (block, name) => {
  const m = block.match(new RegExp(`<${name}>([\\s\\S]*?)<\\/${name}>`));
  return m ? decode(m[1]) : '';
};

const findId = (name = '') => {
  const low = name.toLowerCase();
  for (const [k, v] of Object.entries(TEAM_ALIASES)) {
    if (low.includes(k)) return v;
  }
  return null;
};

const res = await fetch('https://static.cricinfo.com/rss/livescores.xml');
if (!res.ok) throw new Error('RSS fetch failed: HTTP ' + res.status);
const xml = await res.text();
const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 12);

const matches = items.map((m) => {
  const title = tag(m[1], 'title');
  const desc = tag(m[1], 'description');
  const link = tag(m[1], 'link');
  const parts = title.split(/\s+v\s+|\s+vs\s+/i);
  const teamAName = (parts[0] || title).replace(/\d[\d/\s.*()&-]*$/, '').trim();
  const teamBName = (parts[1] || '').replace(/\d[\d/\s.*()&-]*$/, '').trim();
  return {
    title, desc, link,
    teamAName, teamBName,
    teamAId: findId(teamAName),
    teamBId: findId(teamBName),
    isTest: /\bday\b|\bsession\b|\btrail\b|\blead\b|\binnings\b|\bstumps\b/i.test(title + ' ' + desc),
    isLive: /\*|live|day\s+\d|need|trail|lead|opt/i.test(title + ' ' + desc)
  };
}).filter((x) => x.title && !/no match in progress/i.test(x.title));

fs.writeFileSync('live-matches.json', JSON.stringify({
  updatedAt: new Date().toISOString(),
  source: 'ESPNcricinfo RSS',
  matches
}, null, 2));

console.log('Saved', matches.length, 'real live matches:', matches.slice(0, 3).map((x) => x.title));
