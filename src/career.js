// WCC3-style Career Mode, Tournament Bracket Manager & Realistic Match/Over Simulator (used by Skip Bowling Ad & Sim)

import {
  INTERNATIONAL_TEAMS,
  IPL_TEAMS,
  LEGENDS_TEAMS,
  TOURNAMENTS,
  CAREER_TIERS,
  STADIUMS
} from './data.js';

const CAREER_KEY = 'crease24_career_v2';
const TOUR_KEY = 'crease24_tour_v2';

export function loadCareer() {
  try {
    const raw = JSON.parse(localStorage.getItem(CAREER_KEY) || 'null');
    if (raw && raw.name) return raw;
  } catch {}
  return null;
}

export function saveCareer(c) {
  try {
    if (c) localStorage.setItem(CAREER_KEY, JSON.stringify(c));
    else localStorage.removeItem(CAREER_KEY);
  } catch {}
}

export function createCareer({ name, role = 'AR', batHand = 'RHB', stance = 'orthodox', jerseyNum = 18, teamId = 'IND' }) {
  const c = {
    name: (name || 'Rising Star').trim().slice(0, 18),
    role, // BAT | AR | BWL
    batHand, // RHB | LHB
    stance, // orthodox | aggressive | power | tall
    jerseyNum: Math.min(99, Math.max(1, Number(jerseyNum) || 18)),
    teamId,
    myPlayerOnly: true, // WCC3-style: play only your player's balls!
    allowBowlOverride: true, // Let even specialist batters/keepers bowl whenever you want!
    photoDataUrl: null, // Optional user-picked gallery portrait
    xp: 0,
    coins: 250,
    matches: 0,
    wins: 0,
    runs: 0,
    balls: 0,
    hs: 0,
    fifties: 0,
    hundreds: 0,
    wickets: 0,
    fours: 0,
    sixes: 0,
    skills: {
      timing: 65,
      power: 62,
      bowling: role === 'BWL' ? 74 : role === 'AR' ? 68 : 54,
      fielding: 64,
      stamina: 66
    }
  };
  saveCareer(c);
  return c;
}

export function updateCareerPrefs(career, patch) {
  if (!career) return null;
  Object.assign(career, patch);
  saveCareer(career);
  return career;
}

export function getCareerTier(career) {
  if (!career) return CAREER_TIERS[0];
  let tier = CAREER_TIERS[0];
  for (const t of CAREER_TIERS) {
    if (career.xp >= t.minXP) tier = t;
  }
  return tier;
}

export function upgradeCareerSkill(career, skillKey) {
  if (!career || !(skillKey in career.skills)) return false;
  const val = career.skills[skillKey];
  if (val >= 99) return false;
  const cost = Math.round(80 + (val - 55) * 14);
  if (career.coins < cost) return false;
  career.coins -= cost;
  career.skills[skillKey] = Math.min(99, val + 3);
  saveCareer(career);
  return true;
}

export function getUpgradeCost(val) {
  if (val >= 99) return null;
  return Math.round(80 + (val - 55) * 14);
}

export function applyCareerMatchResult(career, { runs, balls, f4, f6, wickets, won }) {
  if (!career) return null;
  const tier = getCareerTier(career);
  career.matches += 1;
  if (won) career.wins += 1;
  career.runs += runs;
  career.balls += balls;
  career.fours += f4;
  career.sixes += f6;
  career.wickets += wickets;
  if (runs > career.hs) career.hs = runs;
  if (runs >= 100) career.hundreds += 1;
  else if (runs >= 50) career.fifties += 1;

  const xpGain = Math.round(45 + runs * 2 + f6 * 6 + wickets * 28 + (won ? 80 : 20));
  const coinGain = Math.round(tier.rewardCoins * (won ? 1.0 : 0.45) + runs * 2 + wickets * 35);
  career.xp += xpGain;
  career.coins += coinGain;
  saveCareer(career);
  return { xpGain, coinGain, newTier: getCareerTier(career) };
}

// Tournament state persistence
export function loadTournament() {
  try {
    return JSON.parse(localStorage.getItem(TOUR_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveTournament(t) {
  try {
    if (t) localStorage.setItem(TOUR_KEY, JSON.stringify(t));
    else localStorage.removeItem(TOUR_KEY);
  } catch {}
}

export function createTournament(tourId, userTeamId, oversChoice) {
  const cfg = TOURNAMENTS[tourId] || TOURNAMENTS.ipl;
  const pool =
    cfg.pool === 'ipl' ? IPL_TEAMS :
    cfg.pool === 'legends' ? LEGENDS_TEAMS :
    cfg.pool === 'asia' ? INTERNATIONAL_TEAMS.filter((t) => ['IND', 'PAK', 'SL', 'BAN', 'AFG'].includes(t.id)) :
    INTERNATIONAL_TEAMS;

  const userTeam = pool.find((t) => t.id === userTeamId) || pool[0];
  const others = pool.filter((t) => t.id !== userTeam.id).slice(0, cfg.teamsCount - 1);
  const selected = [userTeam, ...others];

  // Build fixtures (user matches vs everyone in group, plus final!)
  const fixtures = [];
  if (cfg.isTest) {
    fixtures.push({
      id: 0, round: 'Test Match 1', teamA: selected[0].id, teamB: selected[1].id,
      stadium: cfg.stadiums[0], played: false, winner: null, summary: ''
    });
    fixtures.push({
      id: 1, round: 'Test Match 2', teamA: selected[0].id, teamB: selected[1].id,
      stadium: cfg.stadiums[1], played: false, winner: null, summary: ''
    });
    fixtures.push({
      id: 2, round: 'Series Decider', teamA: selected[0].id, teamB: selected[1].id,
      stadium: cfg.stadiums[2], played: false, winner: null, summary: ''
    });
  } else {
    others.forEach((opp, idx) => {
      fixtures.push({
        id: idx,
        round: `Match ${idx + 1}`,
        teamA: userTeam.id,
        teamB: opp.id,
        stadium: cfg.stadiums[idx % cfg.stadiums.length],
        played: false,
        winner: null,
        summary: ''
      });
    });
    // Semi & Final placeholders (updated dynamically by top standings)
    fixtures.push({
      id: others.length,
      round: 'Semi-Final',
      teamA: userTeam.id,
      teamB: others[0].id,
      stadium: cfg.stadiums[0],
      played: false,
      winner: null,
      summary: ''
    });
    fixtures.push({
      id: others.length + 1,
      round: 'GRAND FINAL',
      teamA: userTeam.id,
      teamB: others[1]?.id || others[0].id,
      stadium: cfg.stadiums[cfg.stadiums.length - 1],
      played: false,
      winner: null,
      summary: ''
    });
  }

  const standings = selected.map((t) => ({
    id: t.id, name: t.name, short: t.short, flag: t.flag, p: 0, w: 0, l: 0, pts: 0
  }));

  const state = {
    tourId: cfg.id,
    name: cfg.name,
    badge: cfg.badge,
    overs: oversChoice || cfg.defaultOvers,
    isTest: !!cfg.isTest,
    ballColor: cfg.ballColor,
    whites: !!cfg.whites,
    userTeamId: userTeam.id,
    teams: selected.map((t) => t.id),
    standings,
    fixtures,
    currentIdx: 0,
    champion: null
  };
  saveTournament(state);
  return state;
}

export function recordTournamentResult(tour, winnerTeamId, summaryText) {
  if (!tour || tour.champion) return tour;
  const fix = tour.fixtures[tour.currentIdx];
  if (!fix) return tour;
  fix.played = true;
  fix.winner = winnerTeamId;
  fix.summary = summaryText;

  const sA = tour.standings.find((s) => s.id === fix.teamA);
  const sB = tour.standings.find((s) => s.id === fix.teamB);
  if (sA && sB) {
    sA.p += 1;
    sB.p += 1;
    if (winnerTeamId === sA.id) { sA.w += 1; sA.pts += 2; sB.l += 1; }
    else { sB.w += 1; sB.pts += 2; sA.l += 1; }
  }
  tour.standings.sort((a, b) => b.pts - a.pts || b.w - a.w);

  tour.currentIdx += 1;
  if (tour.currentIdx >= tour.fixtures.length) {
    if (tour.isTest) {
      const top = tour.standings[0];
      tour.champion = top ? top.id : winnerTeamId;
    } else {
      tour.champion = winnerTeamId;
    }
  }
  saveTournament(tour);
  return tour;
}

// Realistic ball-by-ball simulator for "Skip Bowling (Watch Ad)" & Test declare / Sim Over
export function simulateRemainingInnings({
  runsSoFar, wicketsSoFar, ballsSoFar, maxBalls, target,
  batTeam, bowlTeam, stadiumId, difficulty = 'pro', isTest = false
}) {
  const stad = STADIUMS[stadiumId] || STADIUMS.wankhede;
  let runs = runsSoFar;
  let wickets = wicketsSoFar;
  let balls = ballsSoFar;
  const events = [];

  const avgBat = batTeam.players.slice(0, 6).reduce((s, p) => s + p.bat, 0) / 6;
  const avgBowl = bowlTeam.players.filter((p) => p.type).reduce((s, p, _, a) => s + p.bowl / a.length, 0) || 85;
  const diffBoost = difficulty === 'easy' ? -0.15 : difficulty === 'legend' ? 0.14 : difficulty === 'club' ? -0.05 : 0.04;
  const pitchRunRate = isTest ? 0.62 : maxBalls <= 30 ? 1.55 : maxBalls <= 60 ? 1.38 : maxBalls <= 120 ? 1.24 : 0.96;

  // Bias per ball based on team ratings & difficulty
  const edge = (avgBat - avgBowl) * 0.008 + diffBoost;

  while (balls < maxBalls && wickets < 10) {
    if (target !== null && runs >= target) break;
    balls += 1;
    const r = Math.random();
    const wProb = Math.max(0.015, (isTest ? 0.022 : maxBalls <= 30 ? 0.07 : maxBalls <= 120 ? 0.045 : 0.028) - edge * 0.12);
    const sixProb = Math.max(0.01, (isTest ? 0.015 : 0.068 * pitchRunRate) + edge * 0.08);
    const fourProb = Math.max(0.03, (isTest ? 0.065 : 0.11 * pitchRunRate) * (66 / stad.boundaryR) + edge * 0.08);
    const runProb = isTest ? 0.34 : 0.44;

    if (r < wProb) {
      wickets += 1;
      events.push('W');
    } else if (r < wProb + sixProb) {
      runs += 6;
      events.push('6');
    } else if (r < wProb + sixProb + fourProb) {
      runs += 4;
      events.push('4');
    } else if (r < wProb + sixProb + fourProb + runProb) {
      const add = Math.random() < 0.72 ? 1 : Math.random() < 0.85 ? 2 : 3;
      runs += add;
      events.push(String(add));
    } else {
      events.push('•');
    }
  }

  return {
    runs,
    wickets,
    balls,
    lastOver: events.slice(-6)
  };
}
