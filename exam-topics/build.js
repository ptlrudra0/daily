const fs=require('fs');
const P=JSON.parse(fs.readFileSync('topics.json','utf8'));
const NAV=[['topics.html','Topics'],['practice.html','Practice'],['materials.html','Materials']];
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
<script>document.documentElement.classList.add("js")</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preload" href="assets/fonts/space.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="sky.css?v=5">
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
<script src="sky.js?v=5"></script>
</body>
</html>
`;

/* ---------------- home ---------------- */
const sky = `
    <div class="sky-cell">
      <div class="clouds" aria-hidden="true"><i></i><i></i><i></i></div>
      <p class="sky-caption">Room to revise.</p>
      <button class="motion-control" id="motion" aria-pressed="false">Pause motion</button>
    </div>`;

const home = head('Exam topics \u00b7 semester 1','Every topic for MSUD103, CEUC103 and EEUD101, each one a tap from a video, with every paper, mock and key in one place.','Home') + `
  <section class="hero" aria-label="Semester overview">
    <div class="name-cell">
      <p class="identity">Rudy / Semester 1 \u00b7 December 2026</p>
      <h1 class="count">${total}<span>topics mapped to the syllabus</span></h1>
    </div>
    <div class="statement-cell">
      <p>Maths on Monday.<br>CPF on Wednesday.<br>BEEE on Friday.</p>
      <p class="next" id="next" data-dates="2026-12-14:Maths,2026-12-16:CPF,2026-12-18:BEEE">Next paper</p>
    </div>${sky}
  </section>

  <section class="papers" aria-label="Papers">
${P.map((p,i)=>`    <a class="paper" href="topics.html#${p.slug}">
      <h2>${esc(p.name)}</h2>
      <span class="code">${esc(p.code)}</span>
      <span class="date">${esc(p.date)}</span>
      <span class="figures"><span>${counts[i]} topics</span><span>${p.units.length} ${p.units.length===1?'unit':'units'}</span></span>
      <span class="go">Open <span aria-hidden="true">\u2197</span></span>
    </a>`).join('\n')}
  </section>
` + foot('MSUD103 \u00b7 CEUC103 \u00b7 EEUD101');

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
    <p>By paper, then by unit. Tap a topic to open a YouTube search for it; tap the box to mark it done.</p>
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


/* ---------------- section 1 practice ---------------- */
const QS = [
 {u:'Unit 1', q:'If y = e<sup>2x</sup> sin 3x, what is dy/dx?',
  o:['e<sup>2x</sup>(2 sin 3x + 3 cos 3x)','e<sup>2x</sup>(2 sin 3x \u2212 3 cos 3x)','3e<sup>2x</sup> cos 3x','e<sup>2x</sup>(3 sin 3x + 2 cos 3x)'],
  a:0, why:'Product rule: 2e<sup>2x</sup> sin 3x + 3e<sup>2x</sup> cos 3x. The 2 comes from differentiating the exponential, the 3 from differentiating sin 3x.'},
 {u:'Unit 1', q:'The Maclaurin expansion of log(1 + x), up to the term in x\u00b3, is',
  o:['x \u2212 x\u00b2/2 + x\u00b3/3','x + x\u00b2/2 + x\u00b3/3','x \u2212 x\u00b2 + x\u00b3','x \u2212 x\u00b2/2 \u2212 x\u00b3/3'],
  a:0, why:'f(0) = 0, f\u2032(0) = 1, f\u2033(0) = \u22121, f\u2034(0) = 2, so the series is x \u2212 x\u00b2/2 + x\u00b3/3. The signs alternate.'},
 {u:'Unit 2', q:'If u = (x\u00b2 + y\u00b2)/(x + y), then x \u2202u/\u2202x + y \u2202u/\u2202y equals',
  o:['u','2u','u/2','0'],
  a:0, why:'u is homogeneous of degree 1, so Euler\u2019s theorem gives x u<sub>x</sub> + y u<sub>y</sub> = 1\u00b7u. No differentiation needed.'},
 {u:'Unit 2', q:'The function f(x, y) = x\u00b2 + y\u00b2 \u2212 4x \u2212 6y + 13 has',
  o:['a minimum at (2, 3)','a maximum at (2, 3)','a saddle point at (2, 3)','no stationary point'],
  a:0, why:'f<sub>x</sub> = 2x \u2212 4 = 0 and f<sub>y</sub> = 2y \u2212 6 = 0 give (2, 3). Then rt \u2212 s\u00b2 = 2\u00d72 \u2212 0 = 4 > 0 with r = 2 > 0, so it is a minimum.'},
 {u:'Unit 3', q:'An integrating factor for dy/dx + y cot x = 2 cos x is',
  o:['sin x','cos x','tan x','e<sup>cos x</sup>'],
  a:0, why:'P = cot x, so the factor is e<sup>\u222bcot x dx</sup> = e<sup>ln sin x</sup> = sin x.'},
 {u:'Unit 3', q:'The equation (2xy + y\u00b2) dx + (x\u00b2 + 2xy) dy = 0 is',
  o:['exact','not exact, but made exact by 1/x\u00b2','linear in y','homogeneous of degree 2'],
  a:0, why:'With M = 2xy + y\u00b2 and N = x\u00b2 + 2xy, \u2202M/\u2202y = 2x + 2y and \u2202N/\u2202x = 2x + 2y. They match, so it is exact.'},
 {u:'Unit 4', q:'For y\u2033 + 4y = sin 2x, the correct form of the particular integral is',
  o:['x(A cos 2x + B sin 2x)','A cos 2x + B sin 2x','A sin 2x','x\u00b2(A cos 2x + B sin 2x)'],
  a:0, why:'sin 2x already solves the homogeneous equation (roots \u00b12i), so the trial solution is multiplied by x once. A second x would be wrong.'},
 {u:'Unit 4', q:'The general solution of x\u00b2y\u2033 + xy\u2032 \u2212 y = 0, for x > 0, is',
  o:['y = c\u2081x + c\u2082/x','y = c\u2081 cos(ln x) + c\u2082 sin(ln x)','y = c\u2081 + c\u2082 ln x','y = c\u2081x + c\u2082x ln x'],
  a:0, why:'Put x = e<sup>t</sup>: the auxiliary equation is m(m \u2212 1) + m \u2212 1 = m\u00b2 \u2212 1 = 0, so m = \u00b11 and y = c\u2081e<sup>t</sup> + c\u2082e<sup>\u2212t</sup> = c\u2081x + c\u2082/x.'},
 {u:'Unit 5', q:'In relational algebra, the operation that keeps only chosen columns of a relation is',
  o:['projection','selection','union','natural join'],
  a:0, why:'Projection picks columns; selection picks rows that satisfy a condition.'},
 {u:'Unit 5', q:'A set A has 4 elements. How many subsets does A have, including the empty set and A itself?',
  o:['16','8','4','15'],
  a:0, why:'Each of the 4 elements is either in or out, so there are 2\u2074 = 16 subsets. 15 is the count of proper subsets.'}
];

const TARGET = [2,0,3,1,3,1,2,0,1,3];
function spread(q,i){
  var t = TARGET[i % TARGET.length], a = q.a, n = q.o.length, out = [], shift = (t - a + n) % n;
  for(var j=0;j<n;j++) out.push(q.o[(j - shift + n) % n]);
  return {u:q.u, q:q.q, o:out, a:t, why:q.why};
}

const practice = head('Section 1 practice \u00b7 MSUD103','Ten multiple-choice questions on the MSUD103 syllabus, the kind that fill the first twenty minutes of the paper. Tap an answer and read the reason.','Practice') + `
  <div class="section-heading">
    <h2>Section 1 practice.</h2>
    <p>Ten MCQs, one mark each, the kind that fill the first twenty minutes of the paper. Tap an answer and the reason follows.</p>
  </div>
  <div class="toolbar">
    <span class="readout" id="qscore" aria-live="polite">0 of ${QS.length} answered</span>
    <button class="text-link plain" id="qreset" type="button">Start again</button>
  </div>
  <div class="sheet" id="quiz">
${QS.map((q0,i)=>((q)=>`    <section class="q" data-a="${q.a}">
      <div class="q-head"><span class="q-n">${pad(i+1)}</span><span class="q-u">${esc(q.u)}</span></div>
      <p class="q-t">${q.q}</p>
      <div class="opts" role="group" aria-label="Answer options">
${q.o.map((o,j)=>`        <button class="opt" type="button" data-i="${j}"><span class="k">${'ABCD'[j]}</span><span class="v">${o}</span></button>`).join('\n')}
      </div>
      <p class="why" hidden>${q.why}</p>
    </section>`)(spread(q0,i))).join('\n')}
  </div>
  <div class="score-block">
    <p class="score" id="qfinal" aria-live="polite">Score appears when you have answered all ten.</p>
    <button class="btn" id="qagain" type="button">Start again</button>
  </div>
` + foot('MSUD103 \u00b7 Section 1 practice');

/* ---------------- materials ---------------- */
const FILES=[
 ['Maths','Official syllabus: Maths','MSUD103, the teacher\'s own file · PDF · 384 KB · 3 pages','msud103-syllabus-official.pdf'],
 ['Maths','Mock paper: full pattern','v1, the real 50-mark shape, with key · PDF · 59 KB · 4 pages','msud103-full-pattern-mock.pdf'],
 ['Maths','Mock paper: Units 1-2','v3, 50 marks, with key · PDF · 110 KB · 4 pages','msud103-mock-units-1-2.pdf'],
 ['Maths','Mock paper: Units 3-4','v2, 50 marks, with key · PDF · 107 KB · 4 pages','msud103-mock-units-3-4.pdf'],
 ['Maths','Mock paper: Unit 5','v2, 50 marks, with key · PDF · 154 KB · 5 pages','msud103-mock-unit-5.pdf'],
 ['Maths','Most likely questions','top picks, a best guess · PDF · 68 KB · 1 page','msud103-most-likely-questions.pdf'],
 ['Maths','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 31 KB · 1 page','msud103-coverage-addendum.pdf'],
 ['Maths','Formula and cases sheet (Hetarth)','Hetarth’s own file, built on the Classroom material · 40 methods, two worked examples each · 00-MSUD103_Formula_and_Cases_Sheet-13940f91.pdf · PDF · 1.3 MB · 52 pages','00-MSUD103_Formula_and_Cases_Sheet-13940f91.pdf'],
 ['CPF','Mock paper: all seven units','v2, 50 marks, with key · PDF · 120 KB · 5 pages','ceuc103-mock-all-units.pdf'],
 ['CPF','Question bank: 50 marks','the full 50-mark paper, all seven units · PDF · 44 KB · 6 pages','ceuc103-question-bank-50-marks.pdf'],
 ['CPF','Revision notes: Units 1-7','one section per unit · PDF · 46 KB · 7 pages','ceuc103-revision-notes-units-1-7.pdf'],
 ['CPF','Most likely questions','top picks, a best guess · PDF · 72 KB · 1 page','ceuc103-most-likely-questions.pdf'],
 ['CPF','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 45 KB · 2 pages','ceuc103-coverage-addendum.pdf'],
 ['BEEE','Mock paper: Units 3-7','50 marks, with key · PDF · 129 KB · 6 pages','eeud101-mock-units-3-7.pdf'],
 ['BEEE','Most likely questions','top picks, a best guess · PDF · 46 KB · 1 page','eeud101-most-likely-questions.pdf'],
 ['BEEE','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 30 KB · 1 page','eeud101-coverage-addendum.pdf'],
 ['All','12-paper pack, older-code papers','labelled older-code: 9 of 12 are CEUC101/MSUD101 · PDF · 2.4 MB · 54 pages','charusat-sem1-12-paper-pack.pdf'],
 ['All','36 past papers, all older-code','labelled older-code: no MSUD103, CEUC103 or EEUD101 paper among them · PDF · 6.8 MB · 137 pages','pyq-all-36-papers-maths-cpf-beee.pdf'],
 ['All','Past-paper topics, mapped to the syllabus','what the older-code papers test that you are not; v2 · PDF · 72 KB · 4 pages','pyq-topics-v2-mapped-to-syllabus.pdf'],
 ['All','Official syllabus: CPF and BEEE','covers the other two subjects · PDF · 154 KB · 5 pages','syllabus-copy-official.pdf']
];
const groups=['Maths','CPF','BEEE','All'];
const NW = {18:'Eighteen',19:'Nineteen',20:'Twenty'};
const materials = head('Materials · ' + FILES.length + ' files','The official syllabi, the mock papers with worked keys, the coverage addenda and the past-paper packs, ' + FILES.length + ' PDFs in one place.','Materials') + `
  <div class="section-heading">
    <h2>${NW[FILES.length] || FILES.length} files.</h2>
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
` + foot(FILES.length + ' files · all PDF');

/* ---------------- links (retired: redirects to materials) ---------------- */
const links = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Links moved to Materials</title>
<link rel="canonical" href="materials.html">
<meta http-equiv="refresh" content="0; url=materials.html">
<meta name="robots" content="noindex">
<style>body{margin:0;padding:24px;background:#E6F1FA;color:#78351D;font:16px/1.5 system-ui,sans-serif}a{color:inherit}</style>
</head>
<body><p>Everything on this page now lives on <a href="materials.html">Materials</a>.</p></body>
</html>
`;
fs.writeFileSync('index.html',home);
fs.writeFileSync('topics.html',topics);
fs.writeFileSync('materials.html',materials);
fs.writeFileSync('practice.html',practice);
fs.writeFileSync('links.html',links);
console.log('built', ['index','topics','practice','materials'].map(f=>f+' '+fs.statSync(f+'.html').size).join(' | '));
