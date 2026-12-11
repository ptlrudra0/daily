const fs=require('fs');
const P=JSON.parse(fs.readFileSync('topics.json','utf8'));
const NAV=[['topics.html','Topics'],['materials.html','Materials'],['links.html','Links']];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const total=P.reduce((a,p)=>a+p.units.reduce((b,u)=>b+u.items.length,0),0);
const counts=P.map(p=>p.units.reduce((b,u)=>b+u.items.length,0));
const pad=n=>(n<10?'0':'')+n;

function head(title,desc,current){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#E6F1FA">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preload" href="assets/fonts/space.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="sky.css?v=1">
</head>
<body>
<div class="site">
<header>
  <a class="wordmark" href="index.html" aria-label="Exam topics, home">exam.</a>
  <nav aria-label="Main">
${NAV.map(([h,l])=>`    <a href="${h}"${l===current?' aria-current="page"':''}>${l}</a>`).join('\n')}
  </nav>
</header>
<main id="main">`;
}
const foot=(extra='')=>`
</main>
<footer>
  <p>Topic lines open a YouTube search in a new tab. The mocks are practice papers with worked keys, not official university papers.</p>
  <p class="micro">${extra||'MSUD103 · CEUC103 · EEUD101'}</p>
</footer>
</div>
<script src="sky.js?v=1"></script>
</body>
</html>
`;

/* ---------------- home ---------------- */
const sky = `
    <div class="sky-cell">
      <div class="clouds" aria-hidden="true"><i></i><i></i><i></i></div>
      <p class="sky-caption">Room to revise.</p>
      <button class="motion-control" id="motion" aria-pressed="false">Pause motion</button>
    </div>
    <div class="index-cell">
      <p class="lead">Three papers, ${total} topics, eighteen files. Nothing on the list is outside the official syllabus.</p>
      <a class="c" href="topics.html#msud103"><b class="num">${counts[0]}</b><span>Maths topics</span></a>
      <a class="c" href="topics.html#ceuc103"><b class="num">${counts[1]}</b><span>CPF topics</span></a>
      <a class="c" href="topics.html#eeud101"><b class="num">${counts[2]}</b><span>BEEE topics</span></a>
      <a class="c" href="materials.html"><b class="num">18</b><span>Files</span></a>
    </div>`;

const home = head('Exam topics · semester 1','Every topic for MSUD103, CEUC103 and EEUD101, each one a tap from a video, with every paper, mock and key in one place.','Home') + `
  <section class="hero" aria-label="Semester overview">
    <div class="name-cell">
      <p class="identity">Rudy / Semester 1 · December 2026</p>
      <h1 class="count">${total}<span>topics mapped to the syllabus</span></h1>
    </div>
    <div class="statement-cell">
      <p>Maths on Monday.<br>CPF on Wednesday.<br>BEEE on Friday.</p>
      <a class="text-link" href="topics.html">Open the topic index <span aria-hidden="true">↓</span></a>
    </div>${sky}
  </section>

  <section class="papers" aria-label="Papers">
${P.map((p,i)=>`    <a class="paper" href="topics.html#${p.slug}">
      <h2>${esc(p.name)}</h2>
      <span class="code">${esc(p.code)}</span>
      <span class="date">${esc(p.date)}</span>
      <span class="figures"><span>${counts[i]} topics</span><span>${p.units.length} ${p.units.length===1?'unit':'units'}</span></span>
      <span class="go">Open <span aria-hidden="true">↗</span></span>
    </a>`).join('\n')}
  </section>

  <div class="section-heading">
    <h2>The index is the site.</h2>
    <p>One searchable list of all ${total} topics, tick off what you have covered, every row a tap from a video.</p>
  </div>
  <div class="toolbar">
    <a class="text-link" href="topics.html">Go to all ${total} topics <span aria-hidden="true">↗</span></a>
    <a class="text-link" href="materials.html">Eighteen files <span aria-hidden="true">↗</span></a>
  </div>
` + foot('MSUD103 · CEUC103 · EEUD101');

/* ---------------- topics index ---------------- */
let n=0;
const topicsBody = P.map(p=>{
  const rows = p.units.map(u=>{
    const unitRows = u.items.map(it=>{
      n++;
      return `      <div class="row" data-id="${p.slug}-${n}" data-t="${esc(it.t.toLowerCase())}">
        <a class="t" href="${it.u}" target="_blank" rel="noopener"><span class="i num">${pad(n)}</span><span>${esc(it.t)}</span><span class="x" aria-hidden="true">↗</span></a>
        <button class="tick" type="button" aria-pressed="false" aria-label="Mark ${esc(it.t)} as done"><svg viewBox="0 0 24 24" fill="none" stroke="#FBF8F1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></button>
      </div>`;
    }).join('\n');
    return `    <div class="unit-block">
      <div class="unit-head"><span>${esc(u.unit||'Topics')}</span><em>${u.items.length}</em></div>
${unitRows}
    </div>`;
  }).join('\n');
  return `  <section class="paper-block" id="${p.slug}">
    <div class="paper-head">
      <h2>${esc(p.name)}</h2>
      <p class="meta">${esc(p.code)}<br>${esc(p.date)}<br>${p.units.reduce((b,u)=>b+u.items.length,0)} topics</p>
    </div>
${rows}
  </section>`;
}).join('\n');

const topics = head('All 102 topics · exam','All 102 topics for MSUD103, CEUC103 and EEUD101, grouped by paper and unit. Each row opens a video search; tick what you have covered.','Topics') + `
  <div class="section-heading">
    <h2>All ${total} topics.</h2>
    <p>By paper, then by unit. Tap a line to open a video search, tap the box to mark it done.</p>
  </div>
  <div class="toolbar">
    <label class="search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>
      <input id="q" type="search" placeholder="Search a topic" aria-label="Search topics" autocomplete="off" autocapitalize="none" spellcheck="false">
    </label>
    <p class="readout" id="readout" aria-live="polite">${total} of ${total} topics</p>
  </div>
  <div class="sheet">
${topicsBody}
  </div>
  <p class="empty hidden" id="empty">No topic matches that. Try a shorter word.</p>
` + foot('102 topics · 3 papers');

/* ---------------- materials ---------------- */
const FILES=[
 ['Maths','Official syllabus: Maths','MSUD103, the teacher\'s own file · PDF · 384 KB · 3 pages','msud103-syllabus-official.pdf'],
 ['Maths','Mock paper: Units 1-2','v3, 50 marks, with key · PDF · 66 KB · 4 pages','msud103-mock-units-1-2.pdf'],
 ['Maths','Mock paper: Units 3-4','v2, 50 marks, with key · PDF · 63 KB · 4 pages','msud103-mock-units-3-4.pdf'],
 ['Maths','Mock paper: Unit 5','v2, 50 marks, with key · PDF · 110 KB · 4 pages','msud103-mock-unit-5.pdf'],
 ['Maths','Most likely questions','top picks, a best guess · PDF · 46 KB · 1 page','msud103-most-likely-questions.pdf'],
 ['Maths','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 31 KB · 1 page','msud103-coverage-addendum.pdf'],
 ['CPF','Mock paper: all seven units','v2, 50 marks, with key · PDF · 77 KB · 5 pages','ceuc103-mock-all-units.pdf'],
 ['CPF','Question bank: 50 marks','the full 50-mark paper, all seven units · PDF · 44 KB · 6 pages','ceuc103-question-bank-50-marks.pdf'],
 ['CPF','Revision notes: Units 1-7','one section per unit · PDF · 46 KB · 7 pages','ceuc103-revision-notes-units-1-7.pdf'],
 ['CPF','Most likely questions','top picks, a best guess · PDF · 52 KB · 1 page','ceuc103-most-likely-questions.pdf'],
 ['CPF','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 45 KB · 2 pages','ceuc103-coverage-addendum.pdf'],
 ['BEEE','Mock paper: Units 3-7','50 marks, with key · PDF · 118 KB · 6 pages','eeud101-mock-units-3-7.pdf'],
 ['BEEE','Most likely questions','top picks, a best guess · PDF · 46 KB · 1 page','eeud101-most-likely-questions.pdf'],
 ['BEEE','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 30 KB · 1 page','eeud101-coverage-addendum.pdf'],
 ['All','Sem 1 papers: 12-paper pack','mid-terms for your codes + older-code papers · PDF · 2.4 MB · 53 pages','charusat-sem1-12-paper-pack.pdf'],
 ['All','All 36 past papers','no MSUD103 or CEUC103 paper: older codes only · PDF · 6.9 MB · 136 pages','pyq-all-36-papers-maths-cpf-beee.pdf'],
 ['All','Past-paper topics, mapped to the syllabus','all three subjects, v2 · PDF · 70 KB · 3 pages','pyq-topics-v2-mapped-to-syllabus.pdf'],
 ['All','Official syllabus: CPF and BEEE','covers the other two subjects · PDF · 154 KB · 5 pages','syllabus-copy-official.pdf']
];
const groups=['Maths','CPF','BEEE','All'];
const materials = head('Materials · 18 files','The official syllabi, the mock papers with worked keys, the coverage addenda and the past-paper packs, 18 PDFs in one place.','Materials') + `
  <div class="section-heading">
    <h2>Eighteen files.</h2>
    <p>The official syllabi, the mocks with worked keys, the addenda and the past-paper packs.</p>
  </div>
  <div class="sheet">
${groups.map(g=>`    <section class="paper-block">
      <div class="unit-head"><span>${g==='All'?'All three papers':g}</span><em>${FILES.filter(f=>f[0]===g).length}</em></div>
${FILES.filter(f=>f[0]===g).map(f=>`      <a class="file" href="files/${f[3]}" target="_blank" rel="noopener">
        <span class="name">${esc(f[1])}</span>
        <span class="tag">${g==='All'?'All':g}</span>
        <span class="meta">${esc(f[2])}</span>
        <span class="dl">PDF ↗</span>
      </a>`).join('\n')}
    </section>`).join('\n')}
  </div>
` + foot('18 files · all PDF');

/* ---------------- links ---------------- */
const linksFor=(slug,name)=>FILES.filter(f=>f[0]===name).map(f=>({t:f[1],m:f[2].split(' · ').slice(0,2).join(' · '),h:'files/'+f[3]}));
const links = head('Links · every paper, one page','Quick links for each paper: the topic index, the official syllabus, the mock papers, the most-likely sheet and the coverage addendum.','Links') + `
  <div class="section-heading">
    <h2>Every paper, one page.</h2>
    <p>The index and the files for each paper, and the past-paper packs underneath.</p>
  </div>
  <div class="sheet">
${P.map(p=>`    <section class="paper-block">
      <div class="unit-head"><span>${esc(p.name)} · ${esc(p.code)}</span><em>${esc(p.date)}</em></div>
      <a class="linkrow" href="topics.html#${p.slug}"><span>Topic index, all ${p.units.reduce((b,u)=>b+u.items.length,0)} topics</span><em>on this site</em></a>
${linksFor(p.slug,p.name).map(l=>`      <a class="linkrow" href="${l.h}" target="_blank" rel="noopener"><span>${esc(l.t)}</span><em>${esc(l.m)}</em></a>`).join('\n')}
    </section>`).join('\n')}
    <section class="paper-block">
      <div class="unit-head"><span>All three papers</span><em>packs</em></div>
${FILES.filter(f=>f[0]==='All').map(f=>`      <a class="linkrow" href="files/${f[3]}" target="_blank" rel="noopener"><span>${esc(f[1])}</span><em>PDF</em></a>`).join('\n')}
    </section>
  </div>
` + foot('102 topics · 18 files');

fs.writeFileSync('index.html',home);
fs.writeFileSync('topics.html',topics);
fs.writeFileSync('materials.html',materials);
fs.writeFileSync('links.html',links);
console.log('built', ['index','topics','materials','links'].map(f=>f+' '+fs.statSync(f+'.html').size).join(' | '));
