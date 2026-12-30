// js/data.js — 10 IPL Franchises (with inline SVG crests) & 24 IPL Stars

function makeCrestSVG(shortName, primary, secondary) {
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 4 L72 16 V42 C72 60 56 72 40 76 C24 72 8 60 8 42 V16 Z" fill="${secondary}" stroke="${primary}" stroke-width="4"/>
    <circle cx="40" cy="39" r="21" fill="${primary}" opacity="0.18"/>
    <text x="40" y="46" text-anchor="middle" fill="${primary}" font-family="system-ui,sans-serif" font-weight="900" font-size="18">${shortName}</text>
  </svg>`;
}

const IPL_TEAMS = [
  { id: "csk", name: "Chennai Super Kings", shortName: "CSK", primaryColor: "#facc15", secondaryColor: "#1d4ed8" },
  { id: "mi",  name: "Mumbai Indians",      shortName: "MI",  primaryColor: "#38bdf8", secondaryColor: "#0c4a6e" },
  { id: "rcb", name: "Royal Challengers",   shortName: "RCB", primaryColor: "#ef4444", secondaryColor: "#18181b" },
  { id: "kkr", name: "Kolkata Knight Riders", shortName: "KKR", primaryColor: "#eab308", secondaryColor: "#3b0764" },
  { id: "srh", name: "Sunrisers Hyderabad", shortName: "SRH", primaryColor: "#f97316", secondaryColor: "#1f2937" },
  { id: "gt",  name: "Gujarat Titans",      shortName: "GT",  primaryColor: "#fbbf24", secondaryColor: "#1e293b" },
  { id: "rr",  name: "Rajasthan Royals",    shortName: "RR",  primaryColor: "#ec4899", secondaryColor: "#1e3a8a" },
  { id: "dc",  name: "Delhi Capitals",      shortName: "DC",  primaryColor: "#ef4444", secondaryColor: "#1e40af" },
  { id: "pbks",name: "Punjab Kings",        shortName: "PBKS",primaryColor: "#f87171", secondaryColor: "#7f1d1d" },
  { id: "lsg", name: "Lucknow Super Giants",shortName: "LSG", primaryColor: "#22d3ee", secondaryColor: "#1e3a8a" }
].map(t => ({ ...t, svgLogo: makeCrestSVG(t.shortName, t.primaryColor, t.secondaryColor) }));

const IPL_PLAYERS = [
  { id: 1,  name: "Virat Kohli",          role: "Batter",      basePrice: 2, power: 92, timing: 98, bowling: 35, style: "Right-Hand Batter" },
  { id: 2,  name: "Rohit Sharma",         role: "Batter",      basePrice: 2, power: 95, timing: 95, bowling: 40, style: "Pull-Shot Specialist" },
  { id: 3,  name: "MS Dhoni",             role: "WK",          basePrice: 2, power: 96, timing: 92, bowling: 30, style: "Finisher • Helicopter" },
  { id: 4,  name: "Jasprit Bumrah",       role: "Bowler",      basePrice: 2, power: 45, timing: 50, bowling: 99, style: "Yorker" },
  { id: 5,  name: "Suryakumar Yadav",     role: "Batter",      basePrice: 2, power: 93, timing: 97, bowling: 30, style: "360° Batter" },
  { id: 6,  name: "Vaibhav Sooryavanshi", role: "Batter",      basePrice: 1, power: 91, timing: 88, bowling: 30, style: "Fearless Opener" },
  { id: 7,  name: "Travis Head",          role: "Batter",      basePrice: 2, power: 96, timing: 90, bowling: 52, style: "Powerplay Destroyer" },
  { id: 8,  name: "Heinrich Klaasen",     role: "WK",          basePrice: 2, power: 98, timing: 91, bowling: 25, style: "Spin Crusher" },
  { id: 9,  name: "Andre Russell",        role: "All-Rounder", basePrice: 2, power: 99, timing: 82, bowling: 84, style: "Bouncer" },
  { id: 10, name: "Rashid Khan",          role: "All-Rounder", basePrice: 2, power: 78, timing: 74, bowling: 97, style: "Leg-Spin" },
  { id: 11, name: "Hardik Pandya",        role: "All-Rounder", basePrice: 2, power: 92, timing: 86, bowling: 85, style: "Fast" },
  { id: 12, name: "Shubman Gill",         role: "Batter",      basePrice: 2, power: 88, timing: 95, bowling: 30, style: "Classical Opener" },
  { id: 13, name: "Yashasvi Jaiswal",     role: "Batter",      basePrice: 2, power: 91, timing: 92, bowling: 35, style: "Left-Hand Dasher" },
  { id: 14, name: "Rishabh Pant",         role: "WK",          basePrice: 2, power: 94, timing: 89, bowling: 25, style: "One-Hand Sixes" },
  { id: 15, name: "Sanju Samson",         role: "WK",          basePrice: 2, power: 91, timing: 93, bowling: 25, style: "Clean Striker" },
  { id: 16, name: "Shreyas Iyer",         role: "Batter",      basePrice: 2, power: 87, timing: 91, bowling: 35, style: "Spin Anchor" },
  { id: 17, name: "KL Rahul",             role: "WK",          basePrice: 2, power: 88, timing: 93, bowling: 25, style: "Elegant Opener" },
  { id: 18, name: "Ravindra Jadeja",      role: "All-Rounder", basePrice: 2, power: 84, timing: 85, bowling: 90, style: "Off-Spin" },
  { id: 19, name: "Sunil Narine",         role: "All-Rounder", basePrice: 2, power: 90, timing: 78, bowling: 94, style: "Off-Spin" },
  { id: 20, name: "Pat Cummins",          role: "Bowler",      basePrice: 2, power: 72, timing: 70, bowling: 94, style: "Bouncer" },
  { id: 21, name: "Mitchell Starc",       role: "Bowler",      basePrice: 2, power: 58, timing: 60, bowling: 96, style: "Fast" },
  { id: 22, name: "Arshdeep Singh",       role: "Bowler",      basePrice: 1, power: 42, timing: 48, bowling: 92, style: "Yorker" },
  { id: 23, name: "Nicholas Pooran",      role: "WK",          basePrice: 2, power: 97, timing: 88, bowling: 25, style: "Six Machine" },
  { id: 24, name: "Rinku Singh",          role: "Batter",      basePrice: 1, power: 93, timing: 90, bowling: 30, style: "Death-Over Finisher" }
];
