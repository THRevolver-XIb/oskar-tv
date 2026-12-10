const fs = require('fs');

// 1. Fix the Match Center page (Date)
let matchCenter = fs.readFileSync('src/app/football/[slug]/page.tsx', 'utf8');
matchCenter = matchCenter.replace(/toLocaleDateString\('ar-EG'\)/g, "toLocaleDateString('en-GB')");
fs.writeFileSync('src/app/football/[slug]/page.tsx', matchCenter);

// 2. Fix the Schedule page (Time)
let schedule = fs.readFileSync('src/app/football/page.tsx', 'utf8');
schedule = schedule.replace(/toLocaleTimeString\('ar-EG', \{ hour: '2-digit', minute: '2-digit' \}\)/g, "toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })");
fs.writeFileSync('src/app/football/page.tsx', schedule);

console.log('✅ Time and Date formats fixed!');