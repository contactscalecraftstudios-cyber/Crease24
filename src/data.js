// Crease 24 v2.0 — International teams, IPL franchises, 6 Stadiums, Tournaments, Formats, Shots & Deliveries

export const INTERNATIONAL_TEAMS = [
  {
    id: 'IND', name: 'India', short: 'IND', group: 'int',
    jersey: '#1d4ed8', accent: '#f97316', helmet: '#172554', pants: '#1e3a8a', pads: '#e0f2fe', flag: '🇮🇳',
    players: [
      { name: 'R. Sharma', role: 'BAT', bat: 94, bowl: 28, style: 'RHB Opener' },
      { name: 'S. Gill', role: 'BAT', bat: 91, bowl: 25, style: 'RHB Stroke' },
      { name: 'V. Kohli', role: 'BAT', bat: 97, bowl: 30, style: 'RHB Anchor' },
      { name: 'S. Yadav', role: 'BAT', bat: 92, bowl: 22, style: '360° Finisher' },
      { name: 'H. Pandya', role: 'AR', bat: 88, bowl: 83, type: 'fast', style: 'Pace AR' },
      { name: 'R. Pant', role: 'WK', bat: 89, bowl: 15, style: 'LHB Keeper' },
      { name: 'R. Jadeja', role: 'AR', bat: 84, bowl: 89, type: 'spin-off', style: 'LA Spin AR' },
      { name: 'K. Yadav', role: 'BWL', bat: 42, bowl: 91, type: 'spin-leg', style: 'Wrist Spin' },
      { name: 'J. Bumrah', role: 'BWL', bat: 36, bowl: 97, type: 'fast', style: 'Express Pace' },
      { name: 'M. Shami', role: 'BWL', bat: 34, bowl: 92, type: 'fast', style: 'Seam Master' },
      { name: 'Arshdeep', role: 'BWL', bat: 30, bowl: 88, type: 'fast', style: 'LA Swing' }
    ]
  },
  {
    id: 'AUS', name: 'Australia', short: 'AUS', group: 'int',
    jersey: '#eab308', accent: '#15803d', helmet: '#14532d', pants: '#166534', pads: '#fef9c3', flag: '🇦🇺',
    players: [
      { name: 'T. Head', role: 'BAT', bat: 93, bowl: 45, style: 'LHB Opener' },
      { name: 'M. Marsh', role: 'AR', bat: 88, bowl: 73, type: 'fast', style: 'Power AR' },
      { name: 'S. Smith', role: 'BAT', bat: 92, bowl: 48, style: 'Classic BAT' },
      { name: 'G. Maxwell', role: 'AR', bat: 90, bowl: 75, type: 'spin-off', style: 'Big-Hit AR' },
      { name: 'M. Stoinis', role: 'AR', bat: 85, bowl: 76, type: 'fast', style: 'Finisher AR' },
      { name: 'J. Inglis', role: 'WK', bat: 84, bowl: 15, style: 'Attack WK' },
      { name: 'T. David', role: 'BAT', bat: 84, bowl: 28, style: 'Power Finisher' },
      { name: 'P. Cummins', role: 'BWL', bat: 56, bowl: 94, type: 'fast', style: 'Fast Captain' },
      { name: 'M. Starc', role: 'BWL', bat: 48, bowl: 95, type: 'fast', style: 'LA Thunder' },
      { name: 'A. Zampa', role: 'BWL', bat: 32, bowl: 91, type: 'spin-leg', style: 'Leg Spin' },
      { name: 'J. Hazlewood', role: 'BWL', bat: 28, bowl: 92, type: 'fast', style: 'Line & Length' }
    ]
  },
  {
    id: 'ENG', name: 'England', short: 'ENG', group: 'int',
    jersey: '#dc2626', accent: '#1e3a8a', helmet: '#172554', pants: '#1e3a8a', pads: '#fee2e2', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    players: [
      { name: 'J. Buttler', role: 'WK', bat: 93, bowl: 15, style: 'Dynamic WK' },
      { name: 'P. Salt', role: 'BAT', bat: 88, bowl: 18, style: 'Power Opener' },
      { name: 'W. Jacks', role: 'AR', bat: 86, bowl: 68, type: 'spin-off', style: 'Batting AR' },
      { name: 'H. Brook', role: 'BAT', bat: 90, bowl: 28, style: 'Strike Maker' },
      { name: 'J. Root', role: 'BAT', bat: 93, bowl: 62, type: 'spin-off', style: 'Test Master' },
      { name: 'B. Stokes', role: 'AR', bat: 88, bowl: 82, type: 'fast', style: 'Clutch AR' },
      { name: 'S. Curran', role: 'AR', bat: 78, bowl: 84, type: 'fast', style: 'LA Swing' },
      { name: 'M. Wood', role: 'BWL', bat: 38, bowl: 92, type: 'fast', style: '152 km/h Pace' },
      { name: 'J. Archer', role: 'BWL', bat: 42, bowl: 93, type: 'fast', style: 'Bounce & Pace' },
      { name: 'A. Rashid', role: 'BWL', bat: 40, bowl: 90, type: 'spin-leg', style: 'Googly Master' },
      { name: 'R. Topley', role: 'BWL', bat: 26, bowl: 84, type: 'fast', style: 'Tall Swing' }
    ]
  },
  {
    id: 'SA', name: 'South Africa', short: 'SA', group: 'int',
    jersey: '#16a34a', accent: '#facc15', helmet: '#14532d', pants: '#15803d', pads: '#dcfce7', flag: '🇿🇦',
    players: [
      { name: 'Q. de Kock', role: 'WK', bat: 90, bowl: 15, style: 'LHB Keeper' },
      { name: 'R. Hendricks', role: 'BAT', bat: 85, bowl: 22, style: 'Opener' },
      { name: 'A. Markram', role: 'AR', bat: 88, bowl: 68, type: 'spin-off', style: 'Captain AR' },
      { name: 'H. Klaasen', role: 'BAT', bat: 94, bowl: 18, style: 'Spin Destroyer' },
      { name: 'D. Miller', role: 'BAT', bat: 89, bowl: 20, style: 'Finisher' },
      { name: 'T. Stubbs', role: 'BAT', bat: 86, bowl: 40, style: 'Power Striker' },
      { name: 'M. Jansen', role: 'AR', bat: 76, bowl: 86, type: 'fast', style: 'Tall LA Pace' },
      { name: 'K. Maharaj', role: 'BWL', bat: 48, bowl: 87, type: 'spin-off', style: 'LA Spin' },
      { name: 'K. Rabada', role: 'BWL', bat: 38, bowl: 94, type: 'fast', style: 'Express Pace' },
      { name: 'A. Nortje', role: 'BWL', bat: 26, bowl: 91, type: 'fast', style: 'Raw Thunder' },
      { name: 'T. Shamsi', role: 'BWL', bat: 24, bowl: 87, type: 'spin-leg', style: 'Wrist Spin' }
    ]
  },
  {
    id: 'NZ', name: 'New Zealand', short: 'NZ', group: 'int',
    jersey: '#18181b', accent: '#e4e4e7', helmet: '#09090b', pants: '#18181b', pads: '#d4d4d8', flag: '🇳🇿',
    players: [
      { name: 'D. Conway', role: 'WK', bat: 89, bowl: 15, style: 'LHB Anchor' },
      { name: 'F. Allen', role: 'BAT', bat: 86, bowl: 18, style: 'Fast Starter' },
      { name: 'K. Williamson', role: 'BAT', bat: 94, bowl: 32, style: 'Master Timer' },
      { name: 'R. Ravindra', role: 'AR', bat: 89, bowl: 72, type: 'spin-off', style: 'All-round Gem' },
      { name: 'D. Mitchell', role: 'AR', bat: 88, bowl: 64, type: 'fast', style: 'Middle Order' },
      { name: 'G. Phillips', role: 'AR', bat: 86, bowl: 70, type: 'spin-off', style: 'Athletic Hitter' },
      { name: 'M. Santner', role: 'AR', bat: 72, bowl: 88, type: 'spin-off', style: 'Tight Spin' },
      { name: 'T. Southee', role: 'BWL', bat: 52, bowl: 87, type: 'fast', style: 'Swing Vet' },
      { name: 'T. Boult', role: 'BWL', bat: 44, bowl: 93, type: 'fast', style: 'New-ball Swing' },
      { name: 'L. Ferguson', role: 'BWL', bat: 28, bowl: 90, type: 'fast', style: 'High Pace' },
      { name: 'I. Sodhi', role: 'BWL', bat: 30, bowl: 85, type: 'spin-leg', style: 'Leg Break' }
    ]
  },
  {
    id: 'PAK', name: 'Pakistan', short: 'PAK', group: 'int',
    jersey: '#047857', accent: '#a3e635', helmet: '#064e3b', pants: '#065f46', pads: '#d1fae5', flag: '🇵🇰',
    players: [
      { name: 'M. Rizwan', role: 'WK', bat: 89, bowl: 15, style: 'Busy WK' },
      { name: 'B. Azam', role: 'BAT', bat: 93, bowl: 20, style: 'Cover Drive' },
      { name: 'F. Zaman', role: 'BAT', bat: 87, bowl: 22, style: 'Opener' },
      { name: 'S. Ayub', role: 'BAT', bat: 85, bowl: 48, style: 'No-look Shot' },
      { name: 'I. Ahmed', role: 'AR', bat: 82, bowl: 68, type: 'spin-off', style: 'Finisher' },
      { name: 'S. Khan', role: 'AR', bat: 78, bowl: 84, type: 'spin-leg', style: 'Leg-spin AR' },
      { name: 'I. Wasim', role: 'AR', bat: 74, bowl: 81, type: 'spin-off', style: 'LA Tight' },
      { name: 'S. Afridi', role: 'BWL', bat: 46, bowl: 94, type: 'fast', style: 'LA York' },
      { name: 'N. Shah', role: 'BWL', bat: 32, bowl: 89, type: 'fast', style: 'Pace & Seam' },
      { name: 'H. Rauf', role: 'BWL', bat: 28, bowl: 90, type: 'fast', style: 'Raw Speed' },
      { name: 'A. Ahmed', role: 'BWL', bat: 25, bowl: 86, type: 'spin-leg', style: 'Mystery Spin' }
    ]
  },
  {
    id: 'SL', name: 'Sri Lanka', short: 'SL', group: 'int',
    jersey: '#1e40af', accent: '#facc15', helmet: '#172554', pants: '#1d4ed8', pads: '#fef08a', flag: '🇱🇰',
    players: [
      { name: 'P. Nissanka', role: 'BAT', bat: 87, bowl: 18, style: 'Opener' },
      { name: 'K. Mendis', role: 'WK', bat: 86, bowl: 15, style: 'WK Bat' },
      { name: 'C. Asalanka', role: 'AR', bat: 85, bowl: 62, type: 'spin-off', style: 'Captain' },
      { name: 'K. Perera', role: 'BAT', bat: 83, bowl: 18, style: 'Aggressive' },
      { name: 'A. Mathews', role: 'AR', bat: 82, bowl: 74, type: 'fast', style: 'Vet AR' },
      { name: 'W. Hasaranga', role: 'AR', bat: 76, bowl: 92, type: 'spin-leg', style: 'Googly King' },
      { name: 'D. Shanaka', role: 'AR', bat: 79, bowl: 72, type: 'fast', style: 'Finisher' },
      { name: 'M. Theekshana', role: 'BWL', bat: 38, bowl: 88, type: 'spin-off', style: 'Mystery' },
      { name: 'M. Pathirana', role: 'BWL', bat: 22, bowl: 90, type: 'fast', style: 'Slinger' },
      { name: 'D. Madushanka', role: 'BWL', bat: 24, bowl: 86, type: 'fast', style: 'LA Swing' },
      { name: 'N. Thushara', role: 'BWL', bat: 22, bowl: 84, type: 'fast', style: 'Yorker' }
    ]
  },
  {
    id: 'BAN', name: 'Bangladesh', short: 'BAN', group: 'int',
    jersey: '#065f46', accent: '#ef4444', helmet: '#064e3b', pants: '#047857', pads: '#fee2e2', flag: '🇧🇩',
    players: [
      { name: 'L. Das', role: 'WK', bat: 85, bowl: 15, style: 'Elegant WK' },
      { name: 'T. Hasan', role: 'BAT', bat: 80, bowl: 18, style: 'Opener' },
      { name: 'N. Shanto', role: 'BAT', bat: 84, bowl: 24, style: 'Anchor' },
      { name: 'S. Al Hasan', role: 'AR', bat: 86, bowl: 88, type: 'spin-off', style: 'Legend AR' },
      { name: 'T. Hridoy', role: 'BAT', bat: 83, bowl: 20, style: 'Hitter' },
      { name: 'Mahmudullah', role: 'AR', bat: 82, bowl: 64, type: 'spin-off', style: 'Finisher' },
      { name: 'M. Miraz', role: 'AR', bat: 78, bowl: 86, type: 'spin-off', style: 'Spin AR' },
      { name: 'R. Hossain', role: 'BWL', bat: 42, bowl: 85, type: 'spin-leg', style: 'Leg Spin' },
      { name: 'T. Ahmed', role: 'BWL', bat: 30, bowl: 88, type: 'fast', style: 'Hit Deck' },
      { name: 'M. Rahman', role: 'BWL', bat: 26, bowl: 89, type: 'fast', style: 'Cutter King' },
      { name: 'S. Islam', role: 'BWL', bat: 25, bowl: 84, type: 'fast', style: 'LA Pace' }
    ]
  },
  {
    id: 'AFG', name: 'Afghanistan', short: 'AFG', group: 'int',
    jersey: '#1d4ed8', accent: '#ef4444', helmet: '#1e3a8a', pants: '#1e40af', pads: '#fecaca', flag: '🇦🇫',
    players: [
      { name: 'R. Gurbaz', role: 'WK', bat: 88, bowl: 15, style: 'Power WK' },
      { name: 'I. Zadran', role: 'BAT', bat: 86, bowl: 18, style: 'Classic' },
      { name: 'A. Omarzai', role: 'AR', bat: 84, bowl: 82, type: 'fast', style: 'Pace AR' },
      { name: 'G. Naib', role: 'AR', bat: 80, bowl: 78, type: 'fast', style: 'All-rounder' },
      { name: 'M. Nabi', role: 'AR', bat: 82, bowl: 84, type: 'spin-off', style: 'Vet Spin' },
      { name: 'R. Khan', role: 'AR', bat: 76, bowl: 96, type: 'spin-leg', style: 'Wizard' },
      { name: 'K. Janat', role: 'AR', bat: 74, bowl: 78, type: 'fast', style: 'Seam AR' },
      { name: 'M. Ur Rahman', role: 'BWL', bat: 34, bowl: 88, type: 'spin-off', style: 'Carrom Ball' },
      { name: 'Noor Ahmad', role: 'BWL', bat: 28, bowl: 89, type: 'spin-leg', style: 'LA Wrist' },
      { name: 'F. Farooqi', role: 'BWL', bat: 24, bowl: 89, type: 'fast', style: 'LA Swing' },
      { name: 'Naveen', role: 'BWL', bat: 26, bowl: 86, type: 'fast', style: 'Slower King' }
    ]
  },
  {
    id: 'WI', name: 'West Indies', short: 'WI', group: 'int',
    jersey: '#7f1d1d', accent: '#facc15', helmet: '#450a0a', pants: '#7f1d1d', pads: '#fef08a', flag: '🇯🇲',
    players: [
      { name: 'B. King', role: 'BAT', bat: 86, bowl: 18, style: 'Opener' },
      { name: 'N. Pooran', role: 'WK', bat: 92, bowl: 15, style: '6-Hitter WK' },
      { name: 'S. Hope', role: 'BAT', bat: 87, bowl: 15, style: 'Anchor' },
      { name: 'R. Powell', role: 'BAT', bat: 88, bowl: 45, style: 'Captain Power' },
      { name: 'S. Hetmyer', role: 'BAT', bat: 86, bowl: 18, style: 'LHB Finisher' },
      { name: 'A. Russell', role: 'AR', bat: 91, bowl: 84, type: 'fast', style: 'Muscle AR' },
      { name: 'J. Holder', role: 'AR', bat: 76, bowl: 85, type: 'fast', style: 'Tall Seam' },
      { name: 'A. Hosein', role: 'BWL', bat: 56, bowl: 88, type: 'spin-off', style: 'LA Powerplay' },
      { name: 'A. Joseph', role: 'BWL', bat: 36, bowl: 89, type: 'fast', style: 'Express' },
      { name: 'G. Motie', role: 'BWL', bat: 34, bowl: 86, type: 'spin-off', style: 'Spin' },
      { name: 'S. Joseph', role: 'BWL', bat: 30, bowl: 87, type: 'fast', style: 'Bounce' }
    ]
  }
];

export const IPL_TEAMS = [
  {
    id: 'MUM', name: 'Mumbai Titans', short: 'MUM', group: 'ipl',
    jersey: '#0284c7', accent: '#facc15', helmet: '#0c4a6e', pants: '#0369a1', pads: '#e0f2fe', flag: '🔵',
    home: 'wankhede', players: INTERNATIONAL_TEAMS[0].players
  },
  {
    id: 'CHE', name: 'Chennai Kings', short: 'CHE', group: 'ipl',
    jersey: '#eab308', accent: '#1d4ed8', helmet: '#854d0e', pants: '#ca8a04', pads: '#fef9c3', flag: '🟡',
    home: 'eden', players: [
      { name: 'R. Gaikwad', role: 'BAT', bat: 89, bowl: 20, style: 'Captain Opener' },
      { name: 'D. Conway', role: 'BAT', bat: 89, bowl: 15, style: 'LHB Anchor' },
      { name: 'R. Ravindra', role: 'AR', bat: 87, bowl: 74, type: 'spin-off', style: 'AR' },
      { name: 'S. Dube', role: 'AR', bat: 88, bowl: 58, type: 'fast', style: 'Spin Basher' },
      { name: 'R. Jadeja', role: 'AR', bat: 84, bowl: 89, type: 'spin-off', style: 'All-rounder' },
      { name: 'M. Dhoni', role: 'WK', bat: 88, bowl: 15, style: 'Legend Finisher' },
      { name: 'S. Curran', role: 'AR', bat: 78, bowl: 84, type: 'fast', style: 'LA AR' },
      { name: 'M. Santner', role: 'BWL', bat: 72, bowl: 88, type: 'spin-off', style: 'Spin' },
      { name: 'M. Pathirana', role: 'BWL', bat: 24, bowl: 91, type: 'fast', style: 'Slinger' },
      { name: 'D. Chahar', role: 'BWL', bat: 42, bowl: 86, type: 'fast', style: 'Swing' },
      { name: 'M. Theekshana', role: 'BWL', bat: 30, bowl: 88, type: 'spin-off', style: 'Mystery' }
    ]
  },
  {
    id: 'BLR', name: 'Bengaluru Royals', short: 'BLR', group: 'ipl',
    jersey: '#b91c1c', accent: '#111827', helmet: '#450a0a', pants: '#18181b', pads: '#fee2e2', flag: '🔴',
    home: 'dubai', players: [
      { name: 'V. Kohli', role: 'BAT', bat: 97, bowl: 28, style: 'Chase Master' },
      { name: 'P. Salt', role: 'WK', bat: 89, bowl: 15, style: 'Explosive WK' },
      { name: 'R. Patidar', role: 'BAT', bat: 88, bowl: 18, style: 'Spin Smasher' },
      { name: 'L. Livingstone', role: 'AR', bat: 87, bowl: 74, type: 'spin-leg', style: 'Power AR' },
      { name: 'G. Maxwell', role: 'AR', bat: 89, bowl: 75, type: 'spin-off', style: 'Big Show' },
      { name: 'J. Sharma', role: 'BAT', bat: 84, bowl: 15, style: 'Finisher' },
      { name: 'K. Pandya', role: 'AR', bat: 78, bowl: 83, type: 'spin-off', style: 'LA AR' },
      { name: 'B. Kumar', role: 'BWL', bat: 42, bowl: 89, type: 'fast', style: 'Swing Pro' },
      { name: 'J. Hazlewood', role: 'BWL', bat: 28, bowl: 92, type: 'fast', style: 'Seam' },
      { name: 'M. Siraj', role: 'BWL', bat: 30, bowl: 90, type: 'fast', style: 'Fire Pace' },
      { name: 'Y. Chahal', role: 'BWL', bat: 25, bowl: 91, type: 'spin-leg', style: 'Leg Spin' }
    ]
  },
  {
    id: 'KOL', name: 'Kolkata Knights', short: 'KOL', group: 'ipl',
    jersey: '#581c87', accent: '#facc15', helmet: '#3b0764', pants: '#4c1d95', pads: '#f3e8ff', flag: '🟣',
    home: 'eden', players: [
      { name: 'S. Narine', role: 'AR', bat: 86, bowl: 92, type: 'spin-off', style: 'Mystery AR' },
      { name: 'Q. de Kock', role: 'WK', bat: 89, bowl: 15, style: 'WK Opener' },
      { name: 'S. Iyer', role: 'BAT', bat: 89, bowl: 20, style: 'Captain' },
      { name: 'V. Iyer', role: 'AR', bat: 85, bowl: 64, type: 'fast', style: 'LHB AR' },
      { name: 'R. Singh', role: 'BAT', bat: 89, bowl: 18, style: 'Clutch Finisher' },
      { name: 'A. Russell', role: 'AR', bat: 91, bowl: 84, type: 'fast', style: 'Power AR' },
      { name: 'R. Singh2', role: 'AR', bat: 80, bowl: 68, type: 'fast', style: 'Finisher' },
      { name: 'V. Chakravarthy', role: 'BWL', bat: 26, bowl: 91, type: 'spin-off', style: 'Mystery' },
      { name: 'M. Starc', role: 'BWL', bat: 44, bowl: 94, type: 'fast', style: 'LA Thunder' },
      { name: 'H. Rana', role: 'BWL', bat: 34, bowl: 87, type: 'fast', style: 'Bounce' },
      { name: 'A. Nortje', role: 'BWL', bat: 24, bowl: 90, type: 'fast', style: 'Express' }
    ]
  },
  {
    id: 'HYD', name: 'Hyderabad Sunrisers', short: 'HYD', group: 'ipl',
    jersey: '#ea580c', accent: '#111827', helmet: '#9a3412', pants: '#18181b', pads: '#ffedd5', flag: '🟠',
    home: 'ahmedabad', players: [
      { name: 'T. Head', role: 'BAT', bat: 93, bowl: 42, style: 'Thunder Open' },
      { name: 'A. Sharma', role: 'AR', bat: 91, bowl: 68, type: 'spin-off', style: '6-Hitter' },
      { name: 'I. Kishan', role: 'WK', bat: 88, bowl: 15, style: 'LHB WK' },
      { name: 'N. Reddy', role: 'AR', bat: 84, bowl: 74, type: 'fast', style: 'All-rounder' },
      { name: 'H. Klaasen', role: 'BAT', bat: 94, bowl: 15, style: 'Destroyer' },
      { name: 'A. Samad', role: 'BAT', bat: 82, bowl: 45, style: 'Finisher' },
      { name: 'P. Cummins', role: 'BWL', bat: 56, bowl: 93, type: 'fast', style: 'Captain' },
      { name: 'M. Shami', role: 'BWL', bat: 34, bowl: 91, type: 'fast', style: 'Seam' },
      { name: 'H. Patel', role: 'BWL', bat: 40, bowl: 87, type: 'fast', style: 'Slower Ball' },
      { name: 'R. Chahar', role: 'BWL', bat: 30, bowl: 86, type: 'spin-leg', style: 'Leg Spin' },
      { name: 'T. Natarajan', role: 'BWL', bat: 20, bowl: 87, type: 'fast', style: 'Yorker King' }
    ]
  },
  {
    id: 'RAJ', name: 'Rajasthan Royals', short: 'RAJ', group: 'ipl',
    jersey: '#ec4899', accent: '#1e3a8a', helmet: '#831843', pants: '#1e3a8a', pads: '#fce7f3', flag: '🩷',
    home: 'dubai', players: [
      { name: 'Y. Jaiswal', role: 'BAT', bat: 91, bowl: 28, style: 'LHB Opener' },
      { name: 'S. Samson', role: 'WK', bat: 90, bowl: 15, style: 'Captain WK' },
      { name: 'R. Parag', role: 'AR', bat: 86, bowl: 62, type: 'spin-leg', style: 'Finisher' },
      { name: 'D. Jurel', role: 'BAT', bat: 84, bowl: 15, style: 'Calm Bat' },
      { name: 'S. Hetmyer', role: 'BAT', bat: 86, bowl: 18, style: 'LHB Hitter' },
      { name: 'R. Ashwin', role: 'AR', bat: 72, bowl: 90, type: 'spin-off', style: 'Off Spin' },
      { name: 'W. Hasaranga', role: 'AR', bat: 72, bowl: 90, type: 'spin-leg', style: 'Googly' },
      { name: 'J. Archer', role: 'BWL', bat: 42, bowl: 93, type: 'fast', style: 'Pace' },
      { name: 'T. Boult', role: 'BWL', bat: 40, bowl: 92, type: 'fast', style: 'Swing' },
      { name: 'S. Sharma', role: 'BWL', bat: 28, bowl: 86, type: 'fast', style: 'Swing' },
      { name: 'M. Theekshana', role: 'BWL', bat: 28, bowl: 87, type: 'spin-off', style: 'Mystery' }
    ]
  },
  {
    id: 'DEL', name: 'Delhi Capitals', short: 'DEL', group: 'ipl',
    jersey: '#2563eb', accent: '#dc2626', helmet: '#1e3a8a', pants: '#1d4ed8', pads: '#dbeafe', flag: '🔷',
    home: 'ahmedabad', players: [
      { name: 'J. Fraser', role: 'BAT', bat: 88, bowl: 18, style: 'Power Open' },
      { name: 'K.L. Rahul', role: 'WK', bat: 91, bowl: 15, style: 'Classic WK' },
      { name: 'A. Porel', role: 'BAT', bat: 83, bowl: 18, style: 'LHB' },
      { name: 'T. Stubbs', role: 'BAT', bat: 87, bowl: 40, style: 'Finisher' },
      { name: 'H. Brook', role: 'BAT', bat: 89, bowl: 28, style: 'Strike Maker' },
      { name: 'A. Patel', role: 'AR', bat: 84, bowl: 88, type: 'spin-off', style: 'LA AR' },
      { name: 'K. Yadav', role: 'BWL', bat: 40, bowl: 91, type: 'spin-leg', style: 'Wrist Spin' },
      { name: 'M. Starc', role: 'BWL', bat: 42, bowl: 93, type: 'fast', style: 'Pace' },
      { name: 'M. Kumar', role: 'BWL', bat: 26, bowl: 86, type: 'fast', style: 'Seam' },
      { name: 'T. Natarajan', role: 'BWL', bat: 22, bowl: 87, type: 'fast', style: 'Yorker' },
      { name: 'M. Sharma', role: 'BWL', bat: 24, bowl: 85, type: 'fast', style: 'Cutter' }
    ]
  },
  {
    id: 'GUJ', name: 'Gujarat Lions', short: 'GUJ', group: 'ipl',
    jersey: '#0f172a', accent: '#38bdf8', helmet: '#020617', pants: '#1e293b', pads: '#e0f2fe', flag: '⚫',
    home: 'ahmedabad', players: [
      { name: 'S. Gill', role: 'BAT', bat: 92, bowl: 24, style: 'Captain' },
      { name: 'J. Buttler', role: 'WK', bat: 93, bowl: 15, style: 'Dynamic WK' },
      { name: 'S. Sudharsan', role: 'BAT', bat: 88, bowl: 18, style: 'LHB Anchor' },
      { name: 'G. Phillips', role: 'AR', bat: 86, bowl: 70, type: 'spin-off', style: 'Hitter' },
      { name: 'R. Tewatia', role: 'AR', bat: 82, bowl: 70, type: 'spin-leg', style: 'Finisher' },
      { name: 'W. Sundar', role: 'AR', bat: 78, bowl: 84, type: 'spin-off', style: 'Off Spin' },
      { name: 'R. Khan', role: 'AR', bat: 76, bowl: 96, type: 'spin-leg', style: 'Wizard' },
      { name: 'K. Rabada', role: 'BWL', bat: 36, bowl: 93, type: 'fast', style: 'Express' },
      { name: 'M. Siraj', role: 'BWL', bat: 30, bowl: 89, type: 'fast', style: 'Pace' },
      { name: 'P. Krishna', role: 'BWL', bat: 26, bowl: 87, type: 'fast', style: 'Bounce' },
      { name: 'G. Coetzee', role: 'BWL', bat: 34, bowl: 88, type: 'fast', style: 'Hit Deck' }
    ]
  },
  {
    id: 'LCK', name: 'Lucknow Giants', short: 'LCK', group: 'ipl',
    jersey: '#0ea5e9', accent: '#f97316', helmet: '#0369a1', pants: '#0284c7', pads: '#e0f2fe', flag: '🩵',
    home: 'eden', players: [
      { name: 'M. Marsh', role: 'AR', bat: 88, bowl: 74, type: 'fast', style: 'Power Open' },
      { name: 'A. Markram', role: 'AR', bat: 88, bowl: 68, type: 'spin-off', style: 'Anchor' },
      { name: 'N. Pooran', role: 'WK', bat: 93, bowl: 15, style: '6-Hitter' },
      { name: 'R. Pant', role: 'WK', bat: 90, bowl: 15, style: 'Captain WK' },
      { name: 'D. Miller', role: 'BAT', bat: 89, bowl: 18, style: 'Finisher' },
      { name: 'A. Badoni', role: 'BAT', bat: 82, bowl: 48, style: '360°' },
      { name: 'S. Ahmad', role: 'AR', bat: 76, bowl: 82, type: 'spin-off', style: 'LA AR' },
      { name: 'R. Bishnoi', role: 'BWL', bat: 26, bowl: 90, type: 'spin-leg', style: 'Googly' },
      { name: 'M. Yadav', role: 'BWL', bat: 24, bowl: 91, type: 'fast', style: '155 km/h' },
      { name: 'A. Khan', role: 'BWL', bat: 28, bowl: 87, type: 'fast', style: 'Death Pace' },
      { name: 'M. Khan', role: 'BWL', bat: 22, bowl: 86, type: 'fast', style: 'LA Seam' }
    ]
  },
  {
    id: 'PUN', name: 'Punjab Kings', short: 'PUN', group: 'ipl',
    jersey: '#dc2626', accent: '#facc15', helmet: '#7f1d1d', pants: '#991b1b', pads: '#fee2e2', flag: '❤️',
    home: 'mcg', players: [
      { name: 'P. Singh', role: 'WK', bat: 84, bowl: 15, style: 'Opener' },
      { name: 'J. Inglis', role: 'WK', bat: 85, bowl: 15, style: 'Attack' },
      { name: 'S. Iyer', role: 'BAT', bat: 90, bowl: 20, style: 'Captain' },
      { name: 'G. Maxwell', role: 'AR', bat: 89, bowl: 76, type: 'spin-off', style: 'All-rounder' },
      { name: 'M. Stoinis', role: 'AR', bat: 86, bowl: 78, type: 'fast', style: 'Power AR' },
      { name: 'S. Singh', role: 'BAT', bat: 84, bowl: 20, style: 'Finisher' },
      { name: 'M. Jansen', role: 'AR', bat: 76, bowl: 87, type: 'fast', style: 'LA Pace' },
      { name: 'Y. Chahal', role: 'BWL', bat: 24, bowl: 91, type: 'spin-leg', style: 'Leg Spin' },
      { name: 'Arshdeep', role: 'BWL', bat: 28, bowl: 90, type: 'fast', style: 'LA Swing' },
      { name: 'L. Ferguson', role: 'BWL', bat: 26, bowl: 90, type: 'fast', style: 'Express' },
      { name: 'H. Brar', role: 'BWL', bat: 42, bowl: 84, type: 'spin-off', style: 'LA Spin' }
    ]
  }
];

export const LEGENDS_TEAMS = [
  {
    id: 'IND11', name: "India '11 Legends", short: 'IND11', group: 'legends',
    jersey: '#0284c7', accent: '#f97316', helmet: '#1e3a8a', pants: '#0369a1', pads: '#e0f2fe', flag: '🏆',
    players: [
      { name: 'V. Sehwag', role: 'BAT', bat: 95, bowl: 48, type: 'spin-off', stance: 'aggressive', h: 0.96, skin: '#b97e54', num: 44 },
      { name: 'S. Tendulkar', role: 'BAT', bat: 99, bowl: 56, type: 'spin-leg', stance: 'orthodox', h: 0.92, skin: '#c48a5f', num: 10 },
      { name: 'G. Gambhir', role: 'BAT', bat: 91, bowl: 18, stance: 'orthodox', h: 0.95, skin: '#cc966d', num: 5 },
      { name: 'V. Kohli (11)', role: 'BAT', bat: 94, bowl: 34, type: 'fast', stance: 'orthodox', h: 0.98, skin: '#c68d64', num: 18 },
      { name: 'Y. Singh', role: 'AR', bat: 93, bowl: 78, type: 'spin-off', stance: 'power', h: 1.04, skin: '#ca9268', num: 12 },
      { name: 'M.S. Dhoni', role: 'WK', bat: 96, bowl: 32, type: 'fast', stance: 'power', h: 1.0, skin: '#b57b52', num: 7 },
      { name: 'S. Raina', role: 'AR', bat: 88, bowl: 64, type: 'spin-off', stance: 'aggressive', h: 0.96, skin: '#c48a60', num: 3 },
      { name: 'H. Singh', role: 'BWL', bat: 52, bowl: 92, type: 'spin-off', stance: 'orthodox', h: 1.01, skin: '#c99167', num: 3 },
      { name: 'Z. Khan', role: 'BWL', bat: 38, bowl: 95, type: 'fast', stance: 'tall', h: 1.04, skin: '#bd845a', num: 34 },
      { name: 'M. Patel', role: 'BWL', bat: 26, bowl: 87, type: 'fast', stance: 'tall', h: 1.07, skin: '#b37950', num: 13 },
      { name: 'S. Sreesanth', role: 'BWL', bat: 28, bowl: 88, type: 'fast', stance: 'orthodox', h: 1.02, skin: '#ad724a', num: 36 }
    ]
  },
  {
    id: 'AUS03', name: "Australia '03 Kings", short: 'AUS03', group: 'legends',
    jersey: '#facc15', accent: '#15803d', helmet: '#14532d', pants: '#166534', pads: '#fef9c3', flag: '👑',
    players: [
      { name: 'A. Gilchrist', role: 'WK', bat: 96, bowl: 15, stance: 'aggressive', h: 1.03, skin: '#ecc3a1', num: 18 },
      { name: 'M. Hayden', role: 'BAT', bat: 95, bowl: 18, stance: 'power', h: 1.09, skin: '#eac09d', num: 28 },
      { name: 'R. Ponting', role: 'BAT', bat: 98, bowl: 28, stance: 'orthodox', h: 0.99, skin: '#e8bd9a', num: 14 },
      { name: 'D. Martyn', role: 'BAT', bat: 91, bowl: 30, stance: 'orthodox', h: 1.01, skin: '#e7be9c', num: 30 },
      { name: 'A. Symonds', role: 'AR', bat: 90, bowl: 80, type: 'fast', stance: 'power', h: 1.06, skin: '#9d6844', num: 63 },
      { name: 'M. Bevan', role: 'BAT', bat: 92, bowl: 45, stance: 'orthodox', h: 1.0, skin: '#ecc4a4', num: 12 },
      { name: 'S. Warne', role: 'BWL', bat: 56, bowl: 99, type: 'spin-leg', stance: 'orthodox', h: 1.01, skin: '#eec5a2', num: 23 },
      { name: 'B. Lee', role: 'BWL', bat: 48, bowl: 96, type: 'fast', stance: 'tall', h: 1.05, skin: '#efc9a8', num: 58 },
      { name: 'G. McGrath', role: 'BWL', bat: 24, bowl: 98, type: 'fast', stance: 'tall', h: 1.12, skin: '#edc4a1', num: 11 },
      { name: 'J. Gillespie', role: 'BWL', bat: 34, bowl: 92, type: 'fast', stance: 'tall', h: 1.08, skin: '#ddb08b', num: 4 },
      { name: 'B. Hogg', role: 'BWL', bat: 36, bowl: 89, type: 'spin-leg', stance: 'orthodox', h: 0.99, skin: '#ecc3a1', num: 31 }
    ]
  },
  {
    id: 'WI80', name: "Windies '83 Kings", short: 'WI83', group: 'legends',
    jersey: '#7f1d1d', accent: '#facc15', helmet: '#450a0a', pants: '#f1f5f9', pads: '#f8fafc', flag: '🔥',
    players: [
      { name: 'G. Greenidge', role: 'BAT', bat: 95, bowl: 18, stance: 'power', h: 1.01, skin: '#5c3b24', num: 1 },
      { name: 'D. Haynes', role: 'BAT', bat: 93, bowl: 15, stance: 'orthodox', h: 1.02, skin: '#593922', num: 2 },
      { name: 'V. Richards', role: 'BAT', bat: 99, bowl: 52, type: 'spin-off', stance: 'aggressive', h: 1.0, skin: '#4f311d', num: 4 },
      { name: 'C. Lloyd', role: 'BAT', bat: 94, bowl: 28, stance: 'tall', h: 1.08, skin: '#553520', num: 6 },
      { name: 'L. Gomes', role: 'BAT', bat: 88, bowl: 48, stance: 'orthodox', h: 1.01, skin: '#8c613e', num: 9 },
      { name: 'J. Dujon', role: 'WK', bat: 85, bowl: 15, stance: 'orthodox', h: 0.99, skin: '#6e492e', num: 12 },
      { name: 'M. Marshall', role: 'BWL', bat: 56, bowl: 99, type: 'fast', stance: 'orthodox', h: 1.01, skin: '#4c2f1b', num: 7 },
      { name: 'M. Holding', role: 'BWL', bat: 42, bowl: 97, type: 'fast', stance: 'tall', h: 1.1, skin: '#573722', num: 15 },
      { name: 'J. Garner', role: 'BWL', bat: 34, bowl: 98, type: 'fast', stance: 'tall', h: 1.15, skin: '#4a2e1a', num: 22 },
      { name: 'A. Roberts', role: 'BWL', bat: 32, bowl: 95, type: 'fast', stance: 'tall', h: 1.05, skin: '#52331e', num: 19 },
      { name: 'C. Croft', role: 'BWL', bat: 28, bowl: 92, type: 'fast', stance: 'tall', h: 1.07, skin: '#4d301c', num: 21 }
    ]
  },
  {
    id: 'PAK92', name: "Pakistan '92 Heroes", short: 'PAK92', group: 'legends',
    jersey: '#16a34a', accent: '#a3e635', helmet: '#14532d', pants: '#15803d', pads: '#ecfccb', flag: '⭐',
    players: [
      { name: 'R. Raja', role: 'BAT', bat: 89, bowl: 20, stance: 'orthodox', h: 1.01, skin: '#ca936b', num: 8 },
      { name: 'A. Sohail', role: 'AR', bat: 88, bowl: 64, type: 'spin-off', stance: 'aggressive', h: 0.99, skin: '#c48d65', num: 15 },
      { name: 'J. Miandad', role: 'BAT', bat: 96, bowl: 22, stance: 'orthodox', h: 0.95, skin: '#c78f66', num: 10 },
      { name: 'Inzamam', role: 'BAT', bat: 95, bowl: 18, stance: 'power', h: 1.07, skin: '#cb956d', num: 8 },
      { name: 'I. Khan', role: 'AR', bat: 92, bowl: 96, type: 'fast', stance: 'tall', h: 1.04, skin: '#d19d76', num: 1 },
      { name: 'S. Malik', role: 'BAT', bat: 90, bowl: 30, stance: 'orthodox', h: 0.99, skin: '#c28a61', num: 14 },
      { name: 'M. Khan', role: 'WK', bat: 83, bowl: 15, stance: 'aggressive', h: 0.96, skin: '#bc835a', num: 9 },
      { name: 'W. Akram', role: 'BWL', bat: 68, bowl: 99, type: 'fast', stance: 'tall', h: 1.05, skin: '#c38b62', num: 3 },
      { name: 'W. Younis', role: 'BWL', bat: 38, bowl: 97, type: 'fast', stance: 'orthodox', h: 1.02, skin: '#be855c', num: 99 },
      { name: 'M. Ahmed', role: 'BWL', bat: 34, bowl: 94, type: 'spin-leg', stance: 'orthodox', h: 0.95, skin: '#b97e54', num: 17 },
      { name: 'A. Javed', role: 'BWL', bat: 26, bowl: 88, type: 'fast', stance: 'tall', h: 1.06, skin: '#c58e66', num: 22 }
    ]
  },
  {
    id: 'ENG05', name: "England '05 Legends", short: 'ENG05', group: 'legends',
    jersey: '#1e3a8a', accent: '#dc2626', helmet: '#172554', pants: '#f8fafc', pads: '#f8fafc', flag: '🛡️',
    players: [
      { name: 'M. Trescothick', role: 'BAT', bat: 92, bowl: 24, stance: 'power', h: 1.05, skin: '#ebc2a2', num: 12 },
      { name: 'A. Strauss', role: 'BAT', bat: 90, bowl: 15, stance: 'orthodox', h: 1.02, skin: '#edc5a5', num: 14 },
      { name: 'M. Vaughan', role: 'BAT', bat: 93, bowl: 38, stance: 'orthodox', h: 1.03, skin: '#ebc2a2', num: 21 },
      { name: 'K. Pietersen', role: 'BAT', bat: 96, bowl: 38, stance: 'aggressive', h: 1.09, skin: '#efc8aa', num: 24 },
      { name: 'A. Flintoff', role: 'AR', bat: 91, bowl: 94, type: 'fast', stance: 'power', h: 1.11, skin: '#ecc3a2', num: 11 },
      { name: 'P. Collingwood', role: 'AR', bat: 86, bowl: 68, type: 'fast', stance: 'orthodox', h: 1.01, skin: '#ebc2a1', num: 5 },
      { name: 'G. Jones', role: 'WK', bat: 80, bowl: 15, stance: 'orthodox', h: 1.0, skin: '#eac09e', num: 19 },
      { name: 'A. Giles', role: 'BWL', bat: 48, bowl: 87, type: 'spin-off', stance: 'tall', h: 1.08, skin: '#ebc2a2', num: 8 },
      { name: 'S. Harmison', role: 'BWL', bat: 26, bowl: 93, type: 'fast', stance: 'tall', h: 1.12, skin: '#edc5a5', num: 37 },
      { name: 'M. Hoggard', role: 'BWL', bat: 28, bowl: 90, type: 'fast', stance: 'tall', h: 1.05, skin: '#ecc3a3', num: 2 },
      { name: 'S. Jones', role: 'BWL', bat: 24, bowl: 92, type: 'fast', stance: 'tall', h: 1.06, skin: '#ebc2a2', num: 3 }
    ]
  },
  {
    id: 'SA99', name: "S. Africa '99 Icons", short: 'SA99', group: 'legends',
    jersey: '#15803d', accent: '#facc15', helmet: '#14532d', pants: '#166534', pads: '#fef08a', flag: '💎',
    players: [
      { name: 'G. Kirsten', role: 'BAT', bat: 93, bowl: 18, stance: 'orthodox', h: 0.99, skin: '#ecc3a1', num: 12 },
      { name: 'H. Gibbs', role: 'BAT', bat: 92, bowl: 18, stance: 'aggressive', h: 0.98, skin: '#a97550', num: 1 },
      { name: 'J. Kallis', role: 'AR', bat: 98, bowl: 92, type: 'fast', stance: 'orthodox', h: 1.02, skin: '#e8bd9c', num: 3 },
      { name: 'H. Cronje', role: 'AR', bat: 88, bowl: 72, type: 'fast', stance: 'orthodox', h: 1.05, skin: '#eac09e', num: 5 },
      { name: 'J. Rhodes', role: 'BAT', bat: 89, bowl: 15, stance: 'aggressive', h: 0.95, skin: '#ecc4a3', num: 8 },
      { name: 'L. Klusener', role: 'AR', bat: 94, bowl: 90, type: 'fast', stance: 'power', h: 1.03, skin: '#e9bf9e', num: 69 },
      { name: 'M. Boucher', role: 'WK', bat: 86, bowl: 15, stance: 'orthodox', h: 0.97, skin: '#ecc3a2', num: 9 },
      { name: 'S. Pollock', role: 'AR', bat: 78, bowl: 95, type: 'fast', stance: 'tall', h: 1.06, skin: '#eec6a6', num: 7 },
      { name: 'A. Donald', role: 'BWL', bat: 26, bowl: 97, type: 'fast', stance: 'tall', h: 1.07, skin: '#edc5a5', num: 10 },
      { name: 'N. Boje', role: 'BWL', bat: 44, bowl: 84, type: 'spin-off', stance: 'orthodox', h: 1.01, skin: '#ecc3a1', num: 14 },
      { name: 'M. Ntini', role: 'BWL', bat: 24, bowl: 90, type: 'fast', stance: 'tall', h: 1.05, skin: '#54341e', num: 16 }
    ]
  }
];

export const TEAMS = [...INTERNATIONAL_TEAMS, ...IPL_TEAMS, ...LEGENDS_TEAMS];

export const STADIUMS = {
  wankhede: {
    id: 'wankhede',
    name: 'Mumbai Marine Bowl',
    city: 'Mumbai, IND',
    boundaryR: 62,
    grassA: '#1c6d31',
    grassB: '#237e3a',
    grassPattern: 'stripes',
    pitchColorA: '#c6a471',
    pitchColorB: '#d8bc8e',
    bounceMod: 1.06,
    spinMod: 1.02,
    paceMod: 1.04,
    roofColor: '#1e3a8a',
    fasciaColor: '#facc15',
    seatPalette: ['#1d4ed8', '#38bdf8', '#facc15', '#ffffff', '#f97316'],
    tiers: 2,
    style: 'coastal',
    defaultLight: 'night'
  },
  ahmedabad: {
    id: 'ahmedabad',
    name: 'Narendra Mega Arena',
    city: 'Ahmedabad, IND',
    boundaryR: 68,
    grassA: '#18612c',
    grassB: '#1f7236',
    grassPattern: 'radial',
    pitchColorA: '#cfa972',
    pitchColorB: '#e1c28f',
    bounceMod: 1.02,
    spinMod: 1.05,
    paceMod: 1.0,
    roofColor: '#0f172a',
    fasciaColor: '#f97316',
    seatPalette: ['#f97316', '#2563eb', '#facc15', '#e2e8f0'],
    tiers: 3,
    style: 'mega',
    defaultLight: 'night'
  },
  mcg: {
    id: 'mcg',
    name: 'Melbourne Grand Oval',
    city: 'Melbourne, AUS',
    boundaryR: 72,
    grassA: '#1d692f',
    grassB: '#257c3a',
    grassPattern: 'checker',
    pitchColorA: '#c4a678',
    pitchColorB: '#d5ba8f',
    bounceMod: 1.15,
    spinMod: 0.88,
    paceMod: 1.12,
    roofColor: '#1f2937',
    fasciaColor: '#22c55e',
    seatPalette: ['#15803d', '#eab308', '#334155', '#f8fafc'],
    tiers: 3,
    style: 'oval',
    defaultLight: 'dusk'
  },
  lords: {
    id: 'lords',
    name: 'London Heritage Ground',
    city: 'London, ENG',
    boundaryR: 66,
    grassA: '#206b34',
    grassB: '#287a3d',
    grassPattern: 'stripes',
    pitchColorA: '#baa076',
    pitchColorB: '#cdb68d',
    bounceMod: 1.08,
    spinMod: 0.9,
    paceMod: 1.1,
    roofColor: '#7f1d1d',
    fasciaColor: '#f8fafc',
    seatPalette: ['#1e3a8a', '#f8fafc', '#991b1b', '#eab308'],
    tiers: 2,
    style: 'pavilion',
    defaultLight: 'day'
  },
  dubai: {
    id: 'dubai',
    name: 'Dubai Ring Arena',
    city: 'Dubai, UAE',
    boundaryR: 65,
    grassA: '#1a6830',
    grassB: '#227a39',
    grassPattern: 'radial',
    pitchColorA: '#cfa66c',
    pitchColorB: '#dfc08b',
    bounceMod: 0.98,
    spinMod: 1.12,
    paceMod: 0.96,
    roofColor: '#111827',
    fasciaColor: '#38bdf8',
    seatPalette: ['#38bdf8', '#facc15', '#ef4444', '#f8fafc'],
    tiers: 2,
    style: 'ring',
    defaultLight: 'night'
  },
  eden: {
    id: 'eden',
    name: 'Kolkata Eden Dome',
    city: 'Kolkata, IND',
    boundaryR: 66,
    grassA: '#1b6b30',
    grassB: '#227a39',
    grassPattern: 'checker',
    pitchColorA: '#c29f6d',
    pitchColorB: '#d6b685',
    bounceMod: 1.04,
    spinMod: 1.08,
    paceMod: 1.02,
    roofColor: '#064e3b',
    fasciaColor: '#a3e635',
    seatPalette: ['#581c87', '#facc15', '#1d4ed8', '#22c55e', '#f8fafc'],
    tiers: 2,
    style: 'historic',
    defaultLight: 'night'
  }
};

export const TOURNAMENTS = {
  ipl: {
    id: 'ipl',
    name: 'IPL T20 League',
    badge: '🏆',
    desc: '10 Franchise teams • League + Semis & Final',
    defaultOvers: 20,
    allowedOvers: [5, 10, 20],
    pool: 'ipl',
    ballColor: 'white',
    whites: false,
    stadiums: ['wankhede', 'ahmedabad', 'eden', 'dubai'],
    teamsCount: 6
  },
  t20_wc: {
    id: 't20_wc',
    name: 'T20 World Cup',
    badge: '🌍',
    desc: 'International T20 Cup • Group + Knockouts',
    defaultOvers: 20,
    allowedOvers: [5, 10, 20],
    pool: 'int',
    ballColor: 'white',
    whites: false,
    stadiums: ['dubai', 'mcg', 'wankhede', 'ahmedabad'],
    teamsCount: 8
  },
  odi_wc: {
    id: 'odi_wc',
    name: 'ODI World Cup',
    badge: '🏅',
    desc: '50-Over Glory • Classic International Cup',
    defaultOvers: 50,
    allowedOvers: [10, 20, 50],
    pool: 'int',
    ballColor: 'white',
    whites: false,
    stadiums: ['ahmedabad', 'mcg', 'lords', 'eden'],
    teamsCount: 8
  },
  asia_cup: {
    id: 'asia_cup',
    name: 'Asia Cup',
    badge: '🔥',
    desc: 'IND, PAK, SL, BAN, AFG • Continental Clash',
    defaultOvers: 20,
    allowedOvers: [5, 10, 20, 50],
    pool: 'asia',
    ballColor: 'white',
    whites: false,
    stadiums: ['dubai', 'wankhede', 'eden'],
    teamsCount: 5
  },
  champions_trophy: {
    id: 'champions_trophy',
    name: 'Champions Trophy',
    badge: '👑',
    desc: 'Top 8 ODI Elite • Knockout Showdown',
    defaultOvers: 50,
    allowedOvers: [10, 20, 50],
    pool: 'int',
    ballColor: 'white',
    whites: false,
    stadiums: ['lords', 'dubai', 'mcg'],
    teamsCount: 6
  },
  test_series: {
    id: 'test_series',
    name: 'World Test Series',
    badge: '🏏',
    desc: 'Red Ball • Test Whites • 4-Innings Classic',
    defaultOvers: 90,
    allowedOvers: [20, 50, 90],
    pool: 'int',
    ballColor: 'red',
    whites: true,
    isTest: true,
    stadiums: ['lords', 'mcg', 'wankhede', 'eden'],
    teamsCount: 2
  },
  legends_cup: {
    id: 'legends_cup',
    name: 'Legends Classic Cup',
    badge: '🏛️',
    desc: "IND '11, AUS '03, WI '83, PAK '92 & Icons!",
    defaultOvers: 20,
    allowedOvers: [10, 20, 50],
    pool: 'legends',
    ballColor: 'white',
    whites: false,
    stadiums: ['lords', 'mcg', 'eden', 'wankhede'],
    teamsCount: 6
  }
};

export const LIGHTING = {
  night: {
    label: 'Night Lights',
    skyTop: '#061129',
    skyBottom: '#163366',
    fog: '#10274d',
    ambient: 0.96,
    sunColor: '#f0f6ff',
    sunInt: 0.92,
    floodColor: '#fff9ea',
    floodInt: 2.15,
    crowdBase: '#182844',
    floodOn: true
  },
  dusk: {
    label: 'Golden Dusk',
    skyTop: '#1e1b4b',
    skyBottom: '#ea580c',
    fog: '#623a52',
    ambient: 0.80,
    sunColor: '#ffaf66',
    sunInt: 1.55,
    floodColor: '#ffe7b3',
    floodInt: 0.95,
    crowdBase: '#31233e',
    floodOn: true
  },
  day: {
    label: 'Sunny Day',
    skyTop: '#1d4ed8',
    skyBottom: '#bae6fd',
    fog: '#93c5fd',
    ambient: 0.95,
    sunColor: '#fffdf2',
    sunInt: 2.0,
    floodColor: '#ffffff',
    floodInt: 0.0,
    crowdBase: '#334155',
    floodOn: false
  }
};

export const DIFFICULTY_CFG = {
  // Easy = India vs Zimbabwe style (user still dominates, but bot hits real 4s/6s on loose balls!)
  easy: { label: 'Easy', windowScale: 1.42, spreadX: 0.62, aiSkill: 0.56, aiPower: 0.84, bowlScatter: 0.38, aiLoftChance: 0.14, aiMissBonus: 0.16 },
  club: { label: 'Club', windowScale: 1.18, spreadX: 0.50, aiSkill: 0.66, aiPower: 0.92, bowlScatter: 0.54, aiLoftChance: 0.18, aiMissBonus: 0.11 },
  pro: { label: 'Pro', windowScale: 0.98, spreadX: 0.38, aiSkill: 0.76, aiPower: 0.98, bowlScatter: 0.74, aiLoftChance: 0.22, aiMissBonus: 0.08 },
  legend: { label: 'Legend', windowScale: 0.80, spreadX: 0.26, aiSkill: 0.88, aiPower: 1.04, bowlScatter: 0.92, aiLoftChance: 0.28, aiMissBonus: 0.04 }
};

export const SHOT_DIRS = [
  { id: 'straight', label: 'Straight', angle: 0 },
  { id: 'cover', label: 'Cover', angle: 46 },
  { id: 'point', label: 'Point', angle: 88 },
  { id: 'thirdman', label: '3rd Man', angle: 132 },
  { id: 'fineleg', label: 'Fine Leg', angle: -132 },
  { id: 'squareleg', label: 'Sq. Leg', angle: -88 },
  { id: 'midwicket', label: 'Mid-Wkt', angle: -46 },
  { id: 'midon', label: 'Mid-On', angle: -18 }
];

export const SHOT_TYPES = {
  defend: { id: 'defend', label: 'Defend', power: 0.34, elevMin: 2, elevMax: 9, windowMs: 280, sweetMs: 120, anim: 'defend' },
  ground: { id: 'ground', label: 'Drive', power: 0.96, elevMin: 3, elevMax: 13, windowMs: 225, sweetMs: 92, anim: 'drive' },
  loft: { id: 'loft', label: 'Loft', power: 1.26, elevMin: 27, elevMax: 41, windowMs: 185, sweetMs: 74, anim: 'loft' },
  special: { id: 'special', label: 'Power', power: 1.36, elevMin: 22, elevMax: 36, windowMs: 165, sweetMs: 66, anim: 'helicopter' }
};

export const DELIVERIES = {
  fast: [
    { id: 'good', label: 'Seam', speed: 142, swing: 0.0, spin: 0.0, bounce: 0.50, bounceZ: 4.8 },
    { id: 'outswing', label: 'Out-Swing', speed: 139, swing: 1.85, spin: 0.35, bounce: 0.48, bounceZ: 6.4 },
    { id: 'inswing', label: 'In-Swing', speed: 140, swing: -1.85, spin: -0.35, bounce: 0.48, bounceZ: 6.6 },
    { id: 'yorker', label: 'Yorker', speed: 147, swing: -0.5, spin: 0.0, bounce: 0.27, bounceZ: 8.6 },
    { id: 'bouncer', label: 'Bouncer', speed: 145, swing: 0.15, spin: 0.0, bounce: 0.69, bounceZ: 0.8 },
    { id: 'slower', label: 'Slower', speed: 112, swing: 0.35, spin: 0.45, bounce: 0.45, bounceZ: 5.5 }
  ],
  'spin-leg': [
    { id: 'legbreak', label: 'Leg Break', speed: 88, swing: 0.2, spin: 3.0, bounce: 0.54, bounceZ: 5.8 },
    { id: 'googly', label: 'Googly', speed: 90, swing: -0.2, spin: -2.8, bounce: 0.52, bounceZ: 6.0 },
    { id: 'flight', label: 'Flighted', speed: 80, swing: 0.35, spin: 3.3, bounce: 0.58, bounceZ: 6.8 },
    { id: 'flipper', label: 'Flipper', speed: 102, swing: 0.0, spin: 0.8, bounce: 0.40, bounceZ: 4.9 }
  ],
  'spin-off': [
    { id: 'offbreak', label: 'Off Break', speed: 87, swing: -0.2, spin: -2.8, bounce: 0.54, bounceZ: 5.8 },
    { id: 'doosra', label: 'Arm Ball', speed: 98, swing: 0.45, spin: 0.4, bounce: 0.46, bounceZ: 5.6 },
    { id: 'carrom', label: 'Top Spin', speed: 92, swing: 0.0, spin: 2.3, bounce: 0.58, bounceZ: 6.4 },
    { id: 'dart', label: 'Dart', speed: 104, swing: -0.1, spin: -1.0, bounce: 0.40, bounceZ: 7.2 }
  ]
};

export const FIELD_PRESETS = {
  powerplay: {
    label: 'Powerplay',
    positions: [[11, -24], [-11, -24], [23, 2], [24, -14], [4.5, 13.8], [-23, -11], [-23, 4], [-28, 38], [32, 36]]
  },
  balanced: {
    label: 'Balanced',
    positions: [[12, -22], [-12, -22], [25, -1], [21, 13], [42, -32], [-43, -34], [-26, 2], [-32, 34], [8, -50]]
  },
  attacking: {
    label: 'Attacking',
    positions: [[11, -18], [-11, -18], [19, 6], [3.5, 13.5], [6.8, 12.2], [22, -13], [-21, -8], [-22, 6], [-16, 22]]
  },
  death: {
    label: 'Death',
    positions: [[18, -52], [-18, -52], [48, -22], [-48, -22], [46, 18], [-45, 22], [22, 48], [-24, 48], [18, -20]]
  }
};

export const CAREER_TIERS = [
  { id: 'domestic', label: 'Domestic Circuit', minXP: 0, overs: 10, rewardCoins: 200, stadium: 'eden' },
  { id: 'ipl', label: 'IPL Franchise Pro', minXP: 180, overs: 20, rewardCoins: 450, stadium: 'wankhede' },
  { id: 'asia', label: 'International Call-Up', minXP: 480, overs: 20, rewardCoins: 700, stadium: 'dubai' },
  { id: 'worldcup', label: 'World Cup Contender', minXP: 900, overs: 50, rewardCoins: 1200, stadium: 'ahmedabad' },
  { id: 'legend', label: 'Test Captain Legend', minXP: 1500, overs: 90, rewardCoins: 2000, stadium: 'lords' }
];

export const COMMENTARY = {
  six: [
    'MASSIVE! Launched deep into the top tier for SIX!',
    'Pure sweet-spot timing — out of the stadium!',
    'Picked up the length in a flash — huge MAXIMUM!',
    'Standing tall and dispatched miles over long-on!'
  ],
  four: [
    'CRACKING stroke! Races across the turf for FOUR!',
    'Right off the middle — pierced the gap cleanly!',
    'Textbook drive! Zero chance for the boundary rider.',
    'Timed like butter — four more on the board!'
  ],
  wicket: [
    'TIMBER!! Cartwheeled the off stump out of the ground!',
    'GONE! Straight into the safe pair of hands!',
    'Big breakthrough! The stadium erupts!',
    'Beaten for pace & movement — clean bowled!'
  ],
  dot: [
    'Good tight channel — well left or defended.',
    'Solid forward defense straight down the pitch.',
    'Sharp seam movement! Beats the outside edge.',
    'No run — disciplined fielding inside the circle.'
  ],
  run: [
    'Quick single! Sharp calling between the wickets.',
    'Worked into the deep gap for a comfortable two!',
    'Smart strike rotation keeps the scoreboard ticking.'
  ],
  wide: ['Down the leg channel — umpire signals WIDE!']
};

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
