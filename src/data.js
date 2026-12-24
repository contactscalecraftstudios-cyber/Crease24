// Core teams, players, lighting presets, shots, deliveries, and fielding setups

export const TEAMS = [
  {
    id: 'IND',
    name: 'India',
    short: 'IND',
    jersey: '#1d4ed8',
    accent: '#f97316',
    helmet: '#1e3a8a',
    pants: '#1e40af',
    pads: '#dbeafe',
    flag: '🇮🇳',
    players: [
      { name: 'R. Sharma', role: 'BAT', bat: 93, bowl: 28, style: 'Right-hand Opener' },
      { name: 'S. Gill', role: 'BAT', bat: 90, bowl: 25, style: 'Right-hand Stroke' },
      { name: 'V. Kohli', role: 'BAT', bat: 96, bowl: 30, style: 'Right-hand Anchor' },
      { name: 'S. Yadav', role: 'BAT', bat: 92, bowl: 22, style: '360° Finisher' },
      { name: 'H. Pandya', role: 'AR', bat: 87, bowl: 82, type: 'fast', style: 'Fast All-rounder' },
      { name: 'R. Pant', role: 'WK', bat: 88, bowl: 15, style: 'Aggressive WK' },
      { name: 'R. Jadeja', role: 'AR', bat: 83, bowl: 88, type: 'spin-off', style: 'Left-arm Spin AR' },
      { name: 'K. Yadav', role: 'BWL', bat: 42, bowl: 90, type: 'spin-leg', style: 'Wrist Spinner' },
      { name: 'J. Bumrah', role: 'BWL', bat: 36, bowl: 96, type: 'fast', style: 'Express Pacer' },
      { name: 'M. Shami', role: 'BWL', bat: 34, bowl: 91, type: 'fast', style: 'Seam Bowler' },
      { name: 'Arshdeep', role: 'BWL', bat: 30, bowl: 87, type: 'fast', style: 'Left-arm Swing' }
    ]
  },
  {
    id: 'AUS',
    name: 'Australia',
    short: 'AUS',
    jersey: '#eab308',
    accent: '#15803d',
    helmet: '#14532d',
    pants: '#166534',
    pads: '#fef9c3',
    flag: '🇦🇺',
    players: [
      { name: 'T. Head', role: 'BAT', bat: 92, bowl: 45, style: 'Explosive Opener' },
      { name: 'M. Marsh', role: 'AR', bat: 87, bowl: 72, type: 'fast', style: 'Power Hitter' },
      { name: 'S. Smith', role: 'BAT', bat: 91, bowl: 48, style: 'Classic Batter' },
      { name: 'G. Maxwell', role: 'AR', bat: 89, bowl: 74, type: 'spin-off', style: 'Big-hit AR' },
      { name: 'M. Stoinis', role: 'AR', bat: 85, bowl: 76, type: 'fast', style: 'Finisher AR' },
      { name: 'J. Inglis', role: 'WK', bat: 84, bowl: 15, style: 'Attacking WK' },
      { name: 'T. David', role: 'BAT', bat: 84, bowl: 28, style: 'Power Finisher' },
      { name: 'P. Cummins', role: 'BWL', bat: 56, bowl: 93, type: 'fast', style: 'Fast Captain' },
      { name: 'M. Starc', role: 'BWL', bat: 48, bowl: 94, type: 'fast', style: 'Left-arm Thunder' },
      { name: 'A. Zampa', role: 'BWL', bat: 32, bowl: 90, type: 'spin-leg', style: 'Leg Spinner' },
      { name: 'J. Hazlewood', role: 'BWL', bat: 28, bowl: 91, type: 'fast', style: 'Line & Length' }
    ]
  },
  {
    id: 'ENG',
    name: 'England',
    short: 'ENG',
    jersey: '#dc2626',
    accent: '#1e3a8a',
    helmet: '#172554',
    pants: '#1e3a8a',
    pads: '#fee2e2',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    players: [
      { name: 'J. Buttler', role: 'WK', bat: 93, bowl: 15, style: 'Dynamic WK' },
      { name: 'P. Salt', role: 'BAT', bat: 88, bowl: 18, style: 'Power Opener' },
      { name: 'W. Jacks', role: 'AR', bat: 86, bowl: 68, type: 'spin-off', style: 'Batting AR' },
      { name: 'H. Brook', role: 'BAT', bat: 89, bowl: 28, style: 'Strike Maker' },
      { name: 'L. Livingstone', role: 'AR', bat: 85, bowl: 74, type: 'spin-leg', style: 'Big Hitter' },
      { name: 'B. Stokes', role: 'AR', bat: 87, bowl: 81, type: 'fast', style: 'Clutch AR' },
      { name: 'S. Curran', role: 'AR', bat: 78, bowl: 84, type: 'fast', style: 'Left-arm Swing' },
      { name: 'M. Wood', role: 'BWL', bat: 38, bowl: 92, type: 'fast', style: '150+ km/h Pace' },
      { name: 'J. Archer', role: 'BWL', bat: 42, bowl: 93, type: 'fast', style: 'Bounce & Pace' },
      { name: 'A. Rashid', role: 'BWL', bat: 40, bowl: 90, type: 'spin-leg', style: 'Googly Master' },
      { name: 'R. Topley', role: 'BWL', bat: 26, bowl: 84, type: 'fast', style: 'Tall Swing' }
    ]
  },
  {
    id: 'SA',
    name: 'South Africa',
    short: 'SA',
    jersey: '#16a34a',
    accent: '#facc15',
    helmet: '#14532d',
    pants: '#15803d',
    pads: '#dcfce7',
    flag: '🇿🇦',
    players: [
      { name: 'Q. de Kock', role: 'WK', bat: 90, bowl: 15, style: 'Left-hand WK' },
      { name: 'R. Hendricks', role: 'BAT', bat: 85, bowl: 22, style: 'Elegant Opener' },
      { name: 'A. Markram', role: 'AR', bat: 88, bowl: 68, type: 'spin-off', style: 'Captain AR' },
      { name: 'H. Klaasen', role: 'BAT', bat: 94, bowl: 18, style: 'Spin Destroyer' },
      { name: 'D. Miller', role: 'BAT', bat: 89, bowl: 20, style: 'Ice Finisher' },
      { name: 'T. Stubbs', role: 'BAT', bat: 86, bowl: 40, style: 'Power Striker' },
      { name: 'M. Jansen', role: 'AR', bat: 76, bowl: 86, type: 'fast', style: 'Tall Left-arm' },
      { name: 'K. Maharaj', role: 'BWL', bat: 48, bowl: 86, type: 'spin-off', style: 'Left-arm Spin' },
      { name: 'K. Rabada', role: 'BWL', bat: 38, bowl: 93, type: 'fast', style: 'Express Pace' },
      { name: 'A. Nortje', role: 'BWL', bat: 26, bowl: 91, type: 'fast', style: 'Raw Thunder' },
      { name: 'T. Shamsi', role: 'BWL', bat: 24, bowl: 87, type: 'spin-leg', style: 'Wrist Spin' }
    ]
  },
  {
    id: 'NZ',
    name: 'New Zealand',
    short: 'NZ',
    jersey: '#18181b',
    accent: '#e4e4e7',
    helmet: '#09090b',
    pants: '#18181b',
    pads: '#d4d4d8',
    flag: '🇳🇿',
    players: [
      { name: 'D. Conway', role: 'WK', bat: 89, bowl: 15, style: 'Left-hand Anchor' },
      { name: 'F. Allen', role: 'BAT', bat: 86, bowl: 18, style: 'Fast Starter' },
      { name: 'K. Williamson', role: 'BAT', bat: 93, bowl: 32, style: 'Master Timer' },
      { name: 'R. Ravindra', role: 'AR', bat: 88, bowl: 72, type: 'spin-off', style: 'All-round Gem' },
      { name: 'D. Mitchell', role: 'AR', bat: 88, bowl: 64, type: 'fast', style: 'Middle Order' },
      { name: 'G. Phillips', role: 'AR', bat: 86, bowl: 70, type: 'spin-off', style: 'Athletic Hitter' },
      { name: 'M. Santner', role: 'AR', bat: 72, bowl: 88, type: 'spin-off', style: 'Tight Spinner' },
      { name: 'T. Southee', role: 'BWL', bat: 52, bowl: 87, type: 'fast', style: 'Swing Veteran' },
      { name: 'T. Boult', role: 'BWL', bat: 44, bowl: 93, type: 'fast', style: 'New-ball Swing' },
      { name: 'L. Ferguson', role: 'BWL', bat: 28, bowl: 90, type: 'fast', style: 'High Pace' },
      { name: 'I. Sodhi', role: 'BWL', bat: 30, bowl: 85, type: 'spin-leg', style: 'Leg Break' }
    ]
  },
  {
    id: 'PAK',
    name: 'Pakistan',
    short: 'PAK',
    jersey: '#047857',
    accent: '#a3e635',
    helmet: '#064e3b',
    pants: '#065f46',
    pads: '#d1fae5',
    flag: '🇵🇰',
    players: [
      { name: 'M. Rizwan', role: 'WK', bat: 89, bowl: 15, style: 'Busy WK' },
      { name: 'B. Azam', role: 'BAT', bat: 93, bowl: 20, style: 'Cover Drive Pro' },
      { name: 'F. Zaman', role: 'BAT', bat: 87, bowl: 22, style: 'Fearless Opener' },
      { name: 'S. Ayub', role: 'BAT', bat: 85, bowl: 48, style: 'No-look Shot' },
      { name: 'I. Ahmed', role: 'AR', bat: 82, bowl: 68, type: 'spin-off', style: 'Power Finisher' },
      { name: 'S. Khan', role: 'AR', bat: 78, bowl: 84, type: 'spin-leg', style: 'Leg-spin AR' },
      { name: 'I. Wasim', role: 'AR', bat: 74, bowl: 81, type: 'spin-off', style: 'Left-arm Tight' },
      { name: 'S. Afridi', role: 'BWL', bat: 46, bowl: 94, type: 'fast', style: 'Left-arm York' },
      { name: 'N. Shah', role: 'BWL', bat: 32, bowl: 89, type: 'fast', style: 'Pace & Seam' },
      { name: 'H. Rauf', role: 'BWL', bat: 28, bowl: 90, type: 'fast', style: 'Raw Speed' },
      { name: 'A. Ahmed', role: 'BWL', bat: 25, bowl: 86, type: 'spin-leg', style: 'Mystery Spin' }
    ]
  }
];

export const LIGHTING = {
  night: {
    label: 'Night Lights',
    skyTop: '#060f24',
    skyBottom: '#132a4f',
    fog: '#0d203d',
    ambient: 0.72,
    sunColor: '#e8f1ff',
    sunInt: 0.65,
    floodColor: '#fff8e7',
    floodInt: 1.55,
    crowdBase: '#1b2d4c',
    floodOn: true
  },
  dusk: {
    label: 'Golden Dusk',
    skyTop: '#1e1b4b',
    skyBottom: '#f97316',
    fog: '#5c3c58',
    ambient: 0.78,
    sunColor: '#ffb770',
    sunInt: 1.45,
    floodColor: '#ffe7b3',
    floodInt: 0.85,
    crowdBase: '#31233e',
    floodOn: true
  },
  day: {
    label: 'Sunny Day',
    skyTop: '#2563eb',
    skyBottom: '#bae6fd',
    fog: '#93c5fd',
    ambient: 0.92,
    sunColor: '#fffbeb',
    sunInt: 1.85,
    floodColor: '#ffffff',
    floodInt: 0.0,
    crowdBase: '#334155',
    floodOn: false
  }
};

// Directions in degrees around batsman facing bowler (-Z).
// 0 = straight back past bowler (toward -Z), +90 = Off side (+X for right-hander), -90 = Leg side (-X)
export const SHOT_DIRS = [
  { id: 'straight', label: 'Straight', angle: 0, key: 'W' },
  { id: 'cover', label: 'Cover', angle: 48, key: 'E' },
  { id: 'point', label: 'Point', angle: 88, key: 'D' },
  { id: 'thirdman', label: '3rd Man', angle: 132, key: 'C' },
  { id: 'fineleg', label: 'Fine Leg', angle: -132, key: 'Z' },
  { id: 'squareleg', label: 'Sq. Leg', angle: -88, key: 'A' },
  { id: 'midwicket', label: 'Mid-Wkt', angle: -48, key: 'Q' },
  { id: 'midon', label: 'Mid-On', angle: -16, key: '' }
];

export const SHOT_TYPES = {
  defend: {
    id: 'defend',
    label: 'Defend',
    power: 0.34,
    elevMin: 2,
    elevMax: 10,
    windowMs: 260,
    sweetMs: 110,
    anim: 'defend',
    risk: 0.05
  },
  ground: {
    id: 'ground',
    label: 'Drive',
    power: 0.94,
    elevMin: 4,
    elevMax: 14,
    windowMs: 210,
    sweetMs: 82,
    anim: 'drive',
    risk: 0.14
  },
  loft: {
    id: 'loft',
    label: 'Loft',
    power: 1.24,
    elevMin: 28,
    elevMax: 41,
    windowMs: 175,
    sweetMs: 68,
    anim: 'loft',
    risk: 0.32
  },
  special: {
    id: 'special',
    label: 'Power',
    power: 1.34,
    elevMin: 23,
    elevMax: 37,
    windowMs: 155,
    sweetMs: 60,
    anim: 'helicopter',
    risk: 0.38
  }
};

export const DELIVERIES = {
  fast: [
    { id: 'good', label: 'Fast Seam', speed: 142, swing: 0.0, spin: 0.0, bounce: 0.50, bounceZ: 4.8 },
    { id: 'outswing', label: 'Out-Swing', speed: 138, swing: 1.75, spin: 0.35, bounce: 0.48, bounceZ: 6.4 },
    { id: 'inswing', label: 'In-Swing', speed: 139, swing: -1.75, spin: -0.35, bounce: 0.48, bounceZ: 6.6 },
    { id: 'yorker', label: 'Yorker', speed: 146, swing: -0.5, spin: 0.0, bounce: 0.28, bounceZ: 8.6 },
    { id: 'bouncer', label: 'Bouncer', speed: 144, swing: 0.15, spin: 0.0, bounce: 0.68, bounceZ: 0.8 },
    { id: 'slower', label: 'Slower', speed: 112, swing: 0.35, spin: 0.45, bounce: 0.45, bounceZ: 5.5 }
  ],
  'spin-leg': [
    { id: 'legbreak', label: 'Leg Break', speed: 88, swing: 0.2, spin: 2.9, bounce: 0.54, bounceZ: 5.8 },
    { id: 'googly', label: 'Googly', speed: 90, swing: -0.2, spin: -2.7, bounce: 0.52, bounceZ: 6.0 },
    { id: 'flight', label: 'Flighted', speed: 80, swing: 0.35, spin: 3.2, bounce: 0.58, bounceZ: 6.8 },
    { id: 'flipper', label: 'Quicker', speed: 102, swing: 0.0, spin: 0.8, bounce: 0.40, bounceZ: 4.9 }
  ],
  'spin-off': [
    { id: 'offbreak', label: 'Off Break', speed: 87, swing: -0.2, spin: -2.7, bounce: 0.54, bounceZ: 5.8 },
    { id: 'doosra', label: 'Arm Ball', speed: 97, swing: 0.45, spin: 0.4, bounce: 0.46, bounceZ: 5.6 },
    { id: 'carrom', label: 'Top Spin', speed: 92, swing: 0.0, spin: 2.3, bounce: 0.58, bounceZ: 6.4 },
    { id: 'dart', label: 'Dart', speed: 103, swing: -0.1, spin: -1.0, bounce: 0.40, bounceZ: 7.2 }
  ]
};

// 9 outfielders (excluding bowler and keeper). Origin = center of pitch.
// Batsman is near z = -9.6 facing +Z? Let's keep coordinates crystal clear:
// In scene.js:
//   Striker stumps at z = +9.6 (striker stands at z = +8.8 facing -Z)
//   Bowler stumps at z = -9.6 (bowler runs from -18 -> -9.2 bowling toward +Z)
//   Off side for right-hander facing -Z is -X! Wait: let's check cross product!
//   Right-hander faces -Z (toward bowler). Camera behind striker looks toward -Z.
//   Screen LEFT is -X (Leg side for right-hander facing -Z!), Screen RIGHT is +X (Off side!).
//   YES! Facing -Z: Right hand is +X (OFF SIDE), Left hand is -X (LEG SIDE).
//   So positive angle = Off side (+X), negative angle = Leg side (-X), angle 0 = -Z (Straight).
export const FIELD_PRESETS = {
  balanced: {
    label: 'Balanced',
    positions: [
      [12, -22],   // Mid-off
      [-12, -22],  // Mid-on
      [25, -1],    // Point
      [21, 13],    // Slip/3rd man angle
      [42, -32],   // Deep Cover
      [-43, -34],  // Deep Mid-wicket
      [-26, 2],    // Square Leg
      [-32, 34],   // Fine Leg
      [8, -50]     // Long-off
    ]
  },
  attacking: {
    label: 'Attacking',
    positions: [
      [11, -18],   // Short mid-off
      [-11, -18],  // Short mid-on
      [19, 6],     // Gully/Point
      [3.5, 13.5], // First Slip
      [6.8, 12.2], // Second Slip
      [22, -13],   // Cover
      [-21, -8],   // Short Mid-wkt
      [-22, 6],    // Square Leg
      [-16, 22]    // Short Fine
    ]
  },
  powerplay: {
    label: 'Powerplay',
    positions: [
      [11, -24],
      [-11, -24],
      [23, 2],
      [24, -14],
      [4.5, 13.8],
      [-23, -11],
      [-23, 4],
      [-28, 38],
      [32, 36]
    ]
  },
  death: {
    label: 'Death Overs',
    positions: [
      [18, -52],   // Long-off
      [-18, -52],  // Long-on
      [48, -22],   // Deep Cover
      [-48, -22],  // Deep Mid-wkt
      [46, 18],    // Deep Point/Backward
      [-45, 22],   // Deep Sq Leg
      [22, 48],    // Deep 3rd Man
      [-24, 48],   // Deep Fine Leg
      [18, -20]    // Inner Cover
    ]
  }
};

export const COMMENTARY = {
  six: [
    'MASSIVE! That cleared the stadium roof for SIX!',
    'Pure timing — launched straight into the crowd!',
    'Out of the park! Maximum off the meat of the bat!',
    'Helicopter vibes! What a glorious SIX!',
    'Picked the length early and sent it sailing — 6!'
  ],
  four: [
    'CRACKING shot! Races past the rope for FOUR!',
    'Right out of the middle! Four runs all the way!',
    'Pierced the gap like a laser — boundary!',
    'Sweetest cover drive you will see today — FOUR!',
    'No chance for the fielder! Four more to the total!'
  ],
  wicket: [
    'TIMBER!! Shattered the stumps into pieces!',
    'GONE! What a massive breakthrough for the bowling side!',
    'Straight into the safe hands — WICKET!',
    'Cleaned him up! Unplayable delivery!',
    'Big appeal... OUT! The crowd erupts!'
  ],
  dot: [
    'Good tight line — no run taken.',
    'Watchful defense straight back down the pitch.',
    'Beats the bat! Sharp bowling there.',
    'Solidly played, fielded quickly inside the circle.'
  ],
  run: [
    'Quick single! Great running between the wickets.',
    'Pushed into the gap and they hustle back for two!',
    'Smart cricket — rotating the strike easily.',
    'Driven deep, solid running from both batters.'
  ],
  wide: ['Strayed down the leg side — WIDE ball!'],
  noball: ['Overstepped the crease — NO BALL! Free hit feel!']
};

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
