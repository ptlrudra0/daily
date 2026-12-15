const fs=require('fs');
const P=JSON.parse(fs.readFileSync('topics.json','utf8'));
const NAV=[['topics.html','Topics'],['practice.html','Practice'],['materials.html','Materials']];
const fileKB = f => { try { return Math.round(fs.statSync('files/'+f).size/1024) + ' KB'; } catch(e){ return ''; } };
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const total=P.reduce((a,p)=>a+p.units.reduce((b,u)=>b+u.items.length,0),0);
const counts=P.map(p=>p.units.reduce((b,u)=>b+u.items.length,0));
const pad=n=>(n<10?'0':'')+n;

function head(title,desc,current,opts){
  opts = opts || {};
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#FFE064">
<script>document.documentElement.classList.add("js")</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/switzer-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/switzer-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="sky.css?v=8">${opts.css ? '\n<link rel="stylesheet" href="' + opts.css + '">' : ''}
</head>
<body${opts.bodyClass ? ' class="' + opts.bodyClass + '"' : ''}>
<div class="site">
<header>
  <a class="wordmark" href="index.html"${current==='Practice'?' target="_blank" rel="noopener noreferrer"':''} aria-label="Exam topics, home">exam.</a>
  <nav aria-label="Main">
${NAV.map(([h,l])=>`    <a href="${h}"${(h==='practice.html'||current==='Practice')?' target="_blank" rel="noopener noreferrer"':''}${l===current?' aria-current="page"':''}>${l}</a>`).join('\n')}
  </nav>
</header>
<main id="main">`;
}
const foot=(extra='')=>`
</main>
<footer>
  <p>Topic lines open a YouTube search in a new tab. The mocks are practice papers with worked keys, not official university papers.</p>
  <p class="micro">${extra||'CEUC103 · EEUD101'}</p>
</footer>
</div>
<script src="sky.js?v=8"></script>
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

const home = head('Exam topics \u00b7 semester 1','Every topic for CEUC103 and EEUD101, each one a tap from a video, with every paper, mock and key in one place.','Home') + `
  <section class="hero" aria-label="Semester overview">
    <div class="name-cell">
      <p class="identity">Rudy / Semester 1 \u00b7 December 2026</p>
      <h1 class="count">${total}<span>topics mapped to the syllabus</span></h1>
    </div>
    <div class="statement-cell">
      <p>CPF on Wednesday.<br>BEEE on Friday.</p>
      <p class="next" id="next" data-dates="2026-12-16:CPF,2026-12-18:BEEE">Next paper</p>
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
` + foot('CEUC103 \u00b7 EEUD101');

/* ---------------- topics index ---------------- */
let n=0;
const topicsBody = P.map(p=>{
  const rows = p.units.map(u=>{
    const unitRows = u.items.map(it=>{
      n++;
      return `      <div class="row" data-id="${p.slug}-${n}" data-t="${esc(it.t.toLowerCase())}">
        <a class="t" href="${it.u}" target="_blank" rel="noopener noreferrer"><span class="i num">${pad(n)}</span><span>${esc(it.t)}</span><span class="x" aria-hidden="true">↗</span></a>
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

const topics = head('All ' + total + ' topics · exam','All ' + total + ' topics for CEUC103 and EEUD101, grouped by paper and unit. Each row opens a video search; tick what you have covered.','Topics') + `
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
` + foot(total + ' topics · ' + P.length + ' papers');


/* ---------------- section 1 practice ---------------- */
const QS = [
 {u:'Unit 1', q:'A field accepts a month number from 1 to 12. Which pair are the valid boundary values?',
  o:['1 and 12','6 and 7','0 and 13','5 and 8'],
  a:0, why:'Boundary values sit at the edges of the accepted range. 1 and 12 are the smallest and largest values the field takes; 0 and 13 are the invalid boundary cases just outside it.'},
 {u:'Unit 1', q:'In a flowchart, the symbol that holds a condition is',
  o:['a rectangle','a diamond','a parallelogram','an oval'],
  a:1, why:'A diamond is the decision box and has two outgoing arrows, one for true and one for false. Rectangles are processes, parallelograms input or output, ovals start and stop.'},
 {u:'Unit 2', q:'Which language processor translates the whole source program into object code before execution?',
  o:['an interpreter','a compiler','an assembler','a loader'],
  a:1, why:'A compiler translates the complete program before anything runs. An interpreter runs it statement by statement, an assembler translates assembly language, and a loader puts the finished object code into memory.'},
 {u:'Unit 2', q:'A missing semicolon at the end of a C statement is which type of error?',
  o:['lexical','syntax','logical','run-time'],
  a:1, why:'Every token is a valid token, but they are arranged wrongly, so the compiler reports a syntax error. A lexical error is a malformed token such as an unclosed string; a logical error compiles and runs but gives the wrong answer.'},
 {u:'Unit 3', q:'In C, with int a = 7 and int b = 2, the value of a / b is',
  o:['3.5','3','4','0'],
  a:1, why:'Both operands are int, so C does integer division and truncates towards zero, giving 3. Make one operand a float and the answer becomes 3.5.'},
 {u:'Unit 3', q:'Which standard function copies one string into another?',
  o:['strcat','strcpy','strcmp','strlen'],
  a:1, why:'strcpy(dest, src) copies src, including its terminating null character, into dest. strcat appends, strcmp compares and strlen counts characters.'},
 {u:'Unit 4', q:'When an array is passed to a function in C, what does the function receive?',
  o:['a copy of every element','the address of the first element','a copy of the first element only','the number of elements in the array'],
  a:1, why:'An array name used as an argument becomes a pointer to its first element, so the function works on the caller\u2019s own array. That is why changes made inside the function are still there when it returns.'},
 {u:'Unit 5', q:'Memory obtained from malloc comes from',
  o:['the stack','the heap','the code segment','the CPU registers'],
  a:1, why:'malloc takes memory from the heap, and that block stays reserved until free is called. Stack memory belongs to the function call and disappears the moment the function returns.'},
 {u:'Unit 6', q:'Which composite type lets two or more members share the same memory?',
  o:['struct','union','array','enum'],
  a:1, why:'In a union every member starts at the same address, so the union is as large as its largest member. A struct gives each member its own space.'},
 {u:'Unit 7', q:'Memory allocated with malloc and never freed causes',
  o:['a syntax error','a memory leak','a compile-time segmentation fault','an integer overflow'],
  a:1, why:'The block stays reserved for the life of the program and nothing can reuse it, which is a memory leak. The compiler reports nothing, because the program is valid C.'}
];

const TARGET = [2,0,3,1,3,1,2,0,1,3];
function spread(q,i){
  var t = TARGET[i % TARGET.length], a = q.a, n = q.o.length, out = [], shift = (t - a + n) % n;
  for(var j=0;j<n;j++) out.push(q.o[(j - shift + n) % n]);
  return {u:q.u, q:q.q, o:out, a:t, why:q.why};
}

/* A set is the base file plus any per-unit part files dropped into its parts folder.
   A part file replaces whole units: units it carries take its items, units it does not carry
   keep what the base file already had. Counts are always derived from what is loaded. */
function readSet(base, partsDir){
  let qs = [];
  try { qs = JSON.parse(fs.readFileSync(base,'utf8')).questions || []; } catch(e){ qs = []; }
  if(fs.existsSync(partsDir)){
    fs.readdirSync(partsDir).filter(f => f.endsWith('.json')).sort().forEach(f => {
      try {
        const add = JSON.parse(fs.readFileSync(partsDir + '/' + f,'utf8')).questions || [];
        const units = new Set(add.map(q => String(q.unit)));
        qs = qs.filter(q => !units.has(String(q.unit))).concat(add);
      } catch(e){ console.log('part skipped:', f, e.message); }
    });
  }
  return qs;
}
const MCQ_DATA = readSet('data/ceuc103-mcq.json','data/mcq-parts');
const MSQ_DATA = []; /* multiple-select retired from active practice on Rudy's instruction; data/ceuc103-msq.json kept in the repo */
const SCEN_DATA = (function(){
  const load = f => { try { return JSON.parse(fs.readFileSync(f,'utf8')).questions.map(q => Object.assign({set:'b1'}, q)); } catch(e){ return []; } };
  return load('data/ceuc103-scenario.json').concat(
    (function(){ try { return JSON.parse(fs.readFileSync('data/ceuc103-scenario2.json','utf8')).questions.map(q => Object.assign({set:'b2'}, q)); } catch(e){ return []; } })());
})();
/* only items the content task marks ready are served; anything pending is never shown as practice */
const WRITTEN_DATA = readSet('data/ceuc103-written.json','data/written-parts')
  .filter(q => (q.scenario_status || 'ready') === 'ready');
const QUIZ_TOTAL = MCQ_DATA.length + MSQ_DATA.length + WRITTEN_DATA.length + SCEN_DATA.length;
const UNIT_COUNTS = [1,2,3,4,5,6,7].map(u => [u,
  MCQ_DATA.filter(q=>q.unit===u).length + MSQ_DATA.filter(q=>q.unit===u).length + WRITTEN_DATA.filter(q=>q.unit===u).length + SCEN_DATA.filter(q=>+String(q.unit).replace(/\D/g,'')===u).length]);

let prEyeN = 0;
const prMark = () => {
  /* silhouette traced from the reference lockup: thresholded, upscaled 6x,
     outer contour followed, simplified and smoothed (Catmull-Rom, corners kept) */
  const body="M14.52 0L72.58 0L72.58 29.1C72.5933 34.0283 72.6067 29.4533 72.66 29.57L72.9 29.8L73.21 29.65C73.55 29.05 74.09 27.6217 74.94 26.2C75.79 24.7783 77.225 22.5933 78.31 21.12C79.395 19.6467 80.455 18.4683 81.45 17.36C82.445 16.2517 83.2983 15.4083 84.28 14.47C85.2617 13.5317 86.3867 12.525 87.34 11.73C88.2933 10.935 89.0067 10.4033 90 9.7C90.9933 8.99667 92.1217 8.22667 93.3 7.51C94.4783 6.79333 95.9983 5.96 97.07 5.4C98.1417 4.84 98.3183 4.72333 99.73 4.15C101.142 3.57667 104.402 2.35167 105.54 1.96C106.678 1.56833 106.167 1.905 106.56 1.8C106.953 1.695 107.547 1.42167 107.9 1.33C108.253 1.23833 108.38 1.32833 108.68 1.25C108.98 1.17167 109.098 0.976667 109.7 0.86C110.302 0.743333 111.505 0.693333 112.29 0.55C113.075 0.406667 112.972 0.0916667 114.41 0L120.92 0L120.92 106.46L118.65 106.46C117.852 106.407 116.955 106.207 116.13 106.14C115.305 106.073 114.313 106.138 113.7 106.06C113.087 105.982 112.868 105.747 112.45 105.67C112.032 105.593 112.185 105.795 111.19 105.6C110.195 105.405 107.46 104.762 106.48 104.5C105.5 104.238 105.688 104.147 105.31 104.03C104.932 103.913 104.76 103.995 104.21 103.8C103.66 103.605 102.507 103.043 102.01 102.86C101.513 102.677 101.465 102.792 101.23 102.7C100.995 102.608 100.993 102.48 100.6 102.31C100.207 102.14 100.165 102.332 98.87 101.68C97.575 101.028 94.4117 99.3383 92.83 98.4C91.2483 97.4617 90.27 96.6883 89.38 96.05C88.49 95.4117 88.34 95.2867 87.49 94.57C86.64 93.8533 85.2733 92.6883 84.28 91.75C83.2867 90.8117 82.695 90.295 81.53 88.94C80.365 87.585 78.3883 85.1067 77.29 83.62C76.1917 82.1333 75.6067 81.1817 74.94 80.02C74.2733 78.8583 73.63 77.25 73.29 76.65L72.9 76.42L72.58 76.89L72.58 129.92L14.28 129.92C4.49833 129.855 14.1383 129.633 13.89 129.53C13.6417 129.427 13.2867 129.457 12.79 129.3C12.2933 129.143 11.29 128.76 10.91 128.59C10.53 128.42 10.8367 128.448 10.51 128.28C10.1833 128.112 9.57667 127.958 8.95 127.58C8.32333 127.202 7.44333 126.572 6.75 126.01C6.05667 125.448 5.31333 124.745 4.79 124.21C4.26667 123.675 4.08167 123.438 3.61 122.8C3.13833 122.162 2.41833 121.188 1.96 120.38C1.50167 119.572 1.135 118.72 0.86 117.95C0.585 117.18 0.453333 116.215 0.31 115.76C0.166667 115.305 0.0516667 116.602 0 115.22C-0.0516667 113.838 -0.0516667 108.865 0 107.47C0.0516667 106.075 0.166667 107.318 0.31 106.85C0.453333 106.382 0.571667 105.443 0.86 104.66C1.14833 103.877 1.60833 102.92 2.04 102.15C2.47167 101.38 3.01833 100.627 3.45 100.04C3.88167 99.4533 4.17167 99.125 4.63 98.63C5.08833 98.135 5.53333 97.63 6.2 97.07C6.86667 96.51 7.55833 95.9483 8.63 95.27C9.70167 94.5917 11.4917 93.6133 12.63 93C13.7683 92.3867 14.74 91.98 15.46 91.59C16.18 91.2 16.4933 90.9067 16.95 90.66C17.4067 90.4133 17.9117 90.2667 18.2 90.11C18.4883 89.9533 18.4833 89.825 18.68 89.72C18.8767 89.615 19.04 89.6633 19.38 89.48C19.72 89.2967 19.5433 89.2583 20.72 88.62C21.8967 87.9817 25.12 86.3667 26.44 85.65C27.76 84.9333 28.2733 84.5933 28.64 84.32C29.0067 84.0467 28.6783 84.0883 28.64 84.01C28.6017 83.9317 30.2017 83.8767 28.41 83.85C26.6183 83.8233 19.84 83.8883 17.89 83.85C15.94 83.8117 17.1683 83.6717 16.71 83.62C16.2517 83.5683 15.845 83.6717 15.14 83.54C14.435 83.4083 13.3683 83.1433 12.48 82.83C11.5917 82.5167 10.5567 82.0367 9.81 81.66C9.06333 81.2833 8.65333 81.0267 8 80.57C7.34667 80.1133 6.67333 79.6767 5.89 78.92C5.10667 78.1633 3.955 76.85 3.3 76.03C2.645 75.21 2.19667 74.405 1.96 74C1.72333 73.595 1.97167 73.7967 1.88 73.6C1.78833 73.4033 1.58 73.1583 1.41 72.82C1.24 72.4817 1.055 72.1817 0.86 71.57C0.665 70.9583 0.383333 69.6067 0.24 69.15C0.0966667 68.6933 0.04 70.1867 0 68.83C-0.04 67.4733 -0.04 62.365 0 61.01C0.04 59.655 0.0966667 61.1567 0.24 60.7C0.383333 60.2433 0.678333 58.805 0.86 58.27C1.04167 57.735 1.225 57.7233 1.33 57.49C1.435 57.2567 1.29333 57.2867 1.49 56.87C1.68667 56.4533 2.065 55.6817 2.51 54.99C2.955 54.2983 3.46667 53.5033 4.16 52.72C4.85333 51.9367 5.925 50.9283 6.67 50.29C7.415 49.6517 7.47833 49.5933 8.63 48.89C9.78167 48.1867 12.52 46.6433 13.58 46.07C14.64 45.4967 14.3367 45.8017 14.99 45.45C15.6433 45.0983 16.14 44.7033 17.5 43.96C18.86 43.2167 21.96 41.6417 23.15 40.99C24.34 40.3383 23.9333 40.4283 24.64 40.05C25.3467 39.6717 26.8017 39.02 27.39 38.72C27.9783 38.42 27.975 38.42 28.17 38.25L28.56 37.7L28.25 37.39C26.3417 37.3383 19.3467 37.4417 17.11 37.39C14.8733 37.3383 15.4067 37.1983 14.83 37.08C14.2533 36.9617 13.9767 36.7583 13.65 36.68C13.3233 36.6017 13.1183 36.6867 12.87 36.61C12.6217 36.5333 12.435 36.325 12.16 36.22C11.885 36.115 11.9 36.3067 11.22 35.98C10.54 35.6533 8.995 34.86 8.08 34.26C7.165 33.66 6.27833 32.85 5.73 32.38C5.18167 31.91 5.31333 32.065 4.79 31.44C4.26667 30.815 3.06167 29.2683 2.59 28.63C2.11833 27.9917 2.24833 28.1833 1.96 27.61C1.67167 27.0367 1.135 25.9467 0.86 25.19C0.585 24.4333 0.453333 23.5267 0.31 23.07C0.166667 22.6133 0.0516667 23.8433 0 22.45C-0.0516667 21.0567 -0.04 16.0533 0 14.71C0.04 13.3667 0.0966667 14.86 0.24 14.39C0.383333 13.92 0.573333 12.6983 0.86 11.89C1.14667 11.0817 1.56667 10.2567 1.96 9.54C2.35333 8.82333 2.775 8.20167 3.22 7.59C3.665 6.97833 4.185 6.36667 4.63 5.87C5.075 5.37333 5.38 5.06667 5.89 4.61C6.4 4.15333 6.89333 3.66333 7.69 3.13C8.48667 2.59667 9.96333 1.78833 10.67 1.41C11.3767 1.03167 11.5367 0.99 11.93 0.86C12.3233 0.73 12.5983 0.773333 13.03 0.63C13.4617 0.486667 4.595 0.105 14.52 0Z";
  /* eyes are geometry, not traced: field-coloured disc r13.5 with a black disc
     r9.6 punched 13.4 to the right, both sitting well inside the silhouette */
  const R = 13.5, PR = 9.6, DX = 13.4, DY = -0.5;
  const eyes = [[37.5, 59], [92.6, 59]];
  const eyeShapes = eyes.map(e =>
    `<circle cx="${e[0]}" cy="${e[1]}" r="${R}" fill="var(--pr-field,#FFE064)"/>` +
    `<circle cx="${e[0]+DX}" cy="${e[1]+DY}" r="${PR}" fill="currentColor"/>`).join('');
  if(!prMark.sym){
    prMark.sym = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="prMark" viewBox="0 0 121 130"><path fill="currentColor" d="${body}"/>${eyeShapes}</symbol></svg>`;
  }
  return `<svg viewBox="0 0 121 130" role="img" aria-label="CPF practice mark"><use href="#prMark"/></svg>`;
};
const prMarkDefs = () => prMark.sym || '';
const PRMARK = prMark();
const practice = head('Practice \u00b7 CEUC103',
  MCQ_DATA.length + ' single-answer MCQs on the CEUC103 syllabus. ' +
  'One question at a time, with a review at the end.','Practice',
  {css:'practice.css?v=5', bodyClass:'practice-page'}) + `
  ${PRMARK ? prMarkDefs() : ''}
  <section class="pr-open" aria-label="Practice">
    <div class="pr-lock"><p class="pr-lock-w">Practice<br>CEUC103</p>${PRMARK}</div>
    <p class="pr-open-line">One question at a time, and your answer stays where you left it.</p>
    <a class="pr-open-cta" href="#qsetup">Set your round</a>
  </section>
  <section class="pr-panels">
    <div class="pr-panel-brand">${prMark()}</div>
    <div class="pr-panel-lead">
      <h2>Practice, in rounds.</h2>
      <p class="pr-lead-p">100 single-answer MCQs, 100 written scenarios and 24 applied problems across the seven units. Study practice only: the paper's own format is not published, so nothing here claims the exam uses these.</p>
      <a class="pr-more" href="#qmode">See the sets</a>
    </div>
  </section>

  <section class="qsetup" id="qsetup" aria-label="Set up your practice">
    <p class="qstep">1 \u00b7 What kind of questions?</p>
    <div class="pr-dotfield">
    <div class="qpick" id="qmode" role="group" aria-label="Question type">
      <button class="qpick-btn now" type="button" data-mode="mcq" aria-pressed="true"><b>MCQ</b><span>One right answer</span><em class="cnt">${MCQ_DATA.length}</em></button>
      <button class="qpick-btn" type="button" data-mode="written" aria-pressed="false"${WRITTEN_DATA.length?'':' disabled'}><b>Written</b><span>Longer answers</span><em class="cnt">${WRITTEN_DATA.length||'\u2014'}</em></button>
      <button class="qpick-btn" type="button" data-mode="scenario" aria-pressed="false"${SCEN_DATA.length?'':' disabled'}><b>Scenarios</b><span>Apply it</span><em class="cnt">${SCEN_DATA.length||'\u2014'}</em></button>
    </div>
    </div>
    <div class="qset" id="qset" role="group" aria-label="Which scenario set" hidden>
      <span class="qstep-inline">Scenario set</span>
      <button class="unit-chip now" type="button" data-set="all" aria-pressed="true">Both</button>
      <button class="unit-chip" type="button" data-set="b1" aria-pressed="false">Batch 1 <span class="cnt">${SCEN_DATA.filter(q=>q.set==='b1').length}</span></button>
      <button class="unit-chip" type="button" data-set="b2" aria-pressed="false">Batch 2 <span class="cnt">${SCEN_DATA.filter(q=>q.set==='b2').length}</span></button>
    </div>
    <p class="qstep">2 \u00b7 How many questions?</p>
    <div class="qlen" id="qlen" role="group" aria-label="How many questions">
      <button class="unit-chip" type="button" data-len="5">5</button>
      <button class="unit-chip now" type="button" data-len="10" aria-pressed="true">10</button>
      <button class="unit-chip" type="button" data-len="20">20</button>
      <button class="unit-chip" type="button" data-len="50">50</button>
      <button class="unit-chip" type="button" data-len="0">All</button>
      <label class="qlen-c" for="qcustom">or type a number <input id="qcustom" type="number" min="1" max="${QUIZ_TOTAL}" step="1" inputmode="numeric" value="10"></label>
    </div>
    <p class="qstep">3 \u00b7 Which units? <span class="qstep-opt">optional</span></p>
    <div class="qfilter" id="qfilter" role="group" aria-label="Filter by unit">
      <button class="unit-chip now" type="button" data-unit="all" aria-pressed="true">All units</button>
${UNIT_COUNTS.map(([u,n])=>`      <button class="unit-chip" type="button" data-unit="${u}" aria-pressed="false">Unit ${u} <span class="cnt">${n}</span></button>`).join('\n')}
    </div>
    <p class="qavail-line" id="qavail"></p>
    <button class="qstart" id="qstart" type="button">Start practice</button>
  </section>
  <div class="qrun" id="qrun" hidden>
    <div class="quiz-bar" id="qbar">
      <span class="readout" id="qpos">Question 1 of 10</span>
      <span class="readout" id="qkind">MCQ</span>
      <span class="readout" id="qscore" aria-live="polite">0 checked</span>
      <button class="text-link plain" id="qsetup-back" type="button">Change setup</button>
      <button class="text-link plain" id="qfinish" type="button">Finish and review</button>
      <button class="qmap-toggle" id="qtoggle" type="button" aria-expanded="false">Jump to a question</button>
      <div class="qmap" id="qmap" role="group" aria-label="Jump to a question"></div>
      <span class="q-legend"><b class="fill">1</b>right <b>2</b>wrong <b style="border-style:dashed">3</b>not checked</span>
    </div>
    <div id="qstage"></div>
    <div class="quiz-nav">
      <button class="btn" id="qprev" type="button">Back</button>
      <button class="btn" id="qnext" type="button">Next</button>
    </div>
  </div>
  <div class="toolbar" id="qresettools" hidden>
    <span class="readout">Session finished</span>
    <button class="text-link plain" id="qreset" type="button">Start a new session</button>
  </div>
  <div id="qreview" hidden></div>
  <script>window.QUIZ = {mcq: ${JSON.stringify(MCQ_DATA)}, written: ${JSON.stringify(WRITTEN_DATA)}, scenario: ${JSON.stringify(SCEN_DATA)}};</script>
` + `
</main>
<footer>
  <div class="pr-foot-mark">${prMark()}</div>
  <div class="pr-fields">
    <div class="pr-field">${prMark()}</div>
    <div class="pr-field">${prMark()}</div>
    <div class="pr-field">${prMark()}</div>
  </div>
  <div class="pr-legal">
    <p>Study practice only. The mocks are practice papers with worked keys, not official university papers.</p>
    <p class="micro">CEUC103 \u00b7 practice</p>
  </div>
</footer>
</div>
<script src="sky.js?v=8"></script>
</body>
</html>
`;

/* ---------------- materials ---------------- */
const FILES=[
 ['CPF','350 scenario questions, with C99 solutions and sample I/O','350 scenario-based questions, 50 per unit across all seven units, with C99 solutions, sample I/O and marking schemes · PDF · 499 KB · 135 pages','ceuc103-350-scenario-questions.pdf'],
 ['CPF','Question bank: all seven units, with answers',`the official question bank, 292 questions in bank order with the marks, CO and Bloom level the bank prints; answers for Units 1-3 are the teacher's model answers, Units 4-7 ours · PDF · ${fileKB('ceuc103-question-bank.pdf')} · 72 pages`,'ceuc103-question-bank.pdf'],
 ['CPF','One page, the whole syllabus','every unit on one page, plain lines · PDF · 140 KB · 1 page','ceuc103-one-page-sheet.pdf'],
 ['CPF','Revision plan: today into tomorrow','hour by hour from this afternoon to the 1:15 pm paper; says plainly that the format is unverified · PDF · 83 KB · 1 page','ceuc103-revision-plan.pdf'],
 ['CPF','Syntax and snippets bank','every construct the syllabus names, with the trap that costs marks · PDF · 229 KB · 8 pages','ceuc103-syntax-and-snippets.pdf'],
 ['CPF','What the question bank asks','counts from the 292-question bank: per-unit questions, marks and shapes. Not a prediction, not the paper format · PDF · 85 KB · 2 pages','ceuc103-question-bank-counts.pdf'],
 ['CPF','Mock paper: all seven units','v2, 50 marks, with key · PDF · 129 KB · 5 pages','ceuc103-mock-all-units.pdf'],
 ['CPF','Written practice: scenario questions with marking schemes',`${WRITTEN_DATA.length} scenario questions, questions first and worked answers after · PDF · ${fileKB('ceuc103-written-practice.pdf')} · 20 pages`,'ceuc103-written-practice.pdf'],
 ['CPF','MCQ practice: scenario questions with answer key',`${MCQ_DATA.length} single-answer questions, key at the back · PDF · ${fileKB('ceuc103-practice-questions.pdf')} · 14 pages`,'ceuc103-practice-questions.pdf'],
 ['CPF','Mock paper B: 1, 2, 3 and 5-mark sections','v3, scenario Section A, corrected key, 50 marks, practice structure (not official) · PDF · 121 KB · 5 pages','ceuc103-mock-paper-b.pdf'],
 ['CPF','Question bank: 50 marks','the full 50-mark paper, all seven units · PDF · 44 KB · 6 pages','ceuc103-question-bank-50-marks.pdf'],
 ['CPF','Revision notes: Units 1-7','one section per unit · PDF · 46 KB · 7 pages','ceuc103-revision-notes-units-1-7.pdf'],
 ['CPF','Most likely questions','top picks, a best guess · PDF · 72 KB · 1 page','ceuc103-most-likely-questions.pdf'],
 ['CPF','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 45 KB · 2 pages','ceuc103-coverage-addendum.pdf'],
 ['BEEE','Mock paper: Units 3-7','50 marks, with key · PDF · 129 KB · 6 pages','eeud101-mock-units-3-7.pdf'],
 ['BEEE','Most likely questions','top picks, a best guess · PDF · 46 KB · 1 page','eeud101-most-likely-questions.pdf'],
 ['BEEE','Coverage addendum','syllabus lines the mocks miss, answers · PDF · 30 KB · 1 page','eeud101-coverage-addendum.pdf'],
 ['All','12-paper pack, older-code papers','older-code: the CEUC101 papers are CPF practice; the rest are not current · PDF · 2.4 MB · 54 pages','charusat-sem1-12-paper-pack.pdf'],
 ['All','36 past papers, all older-code','older-code only: no CEUC103 paper among them, so CPF and BEEE practice only · PDF · 6.8 MB · 137 pages','pyq-all-36-papers-maths-cpf-beee.pdf'],
 ['All','Past-paper topics, mapped to the syllabus','what the older-code papers test; the CPF and BEEE lines still apply, the maths lines are archive · PDF · 72 KB · 4 pages','pyq-topics-v2-mapped-to-syllabus.pdf'],
 ['All','Official syllabus: CPF','CEUC103 only, all seven units; no BEEE syllabus document exists · PDF · 154 KB · 5 pages','syllabus-copy-official.pdf'],
];
const groups=['CPF','BEEE','All'];
const NW = {18:'Eighteen',19:'Nineteen',20:'Twenty'};
const materials = head('Materials · ' + FILES.length + ' files','The official syllabi, the mock papers with worked keys, the coverage addenda and the past-paper packs, ' + FILES.length + ' PDFs in one place.','Materials') + `
  <div class="section-heading">
    <h2>${NW[FILES.length] || FILES.length} files.</h2>
    <p>The official syllabi, the mocks with worked keys, the addenda and the past-paper packs.</p>
  </div>
  <div class="sheet">
${groups.map(g=>`    <section class="paper-block">
      <div class="unit-head"><span>${g==='All'?'Past papers and the syllabus':g}</span><em>${FILES.filter(f=>f[0]===g).length}</em></div>
${FILES.filter(f=>f[0]===g).map(f=>`      <a class="file" href="files/${f[3]}" target="_blank" rel="noopener noreferrer">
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
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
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
const favBody = (prMark.sym.match(/^<svg[^>]*>([\s\S]*)<\/svg>$/) || [,''])[1]
  .replace(/<symbol id="prMark"[^>]*>/,'<g>').replace(/<\/symbol>/,'</g>');
fs.writeFileSync('assets/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 121 130"><rect width="121" height="130" fill="#FFE064"/><g>'+favBody+'</g></svg>');
fs.writeFileSync('materials.html',materials);
fs.writeFileSync('practice.html',practice);
fs.writeFileSync('links.html',links);
console.log('built', ['index','topics','practice','materials'].map(f=>f+' '+fs.statSync(f+'.html').size).join(' | '));
