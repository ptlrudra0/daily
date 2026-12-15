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
<meta name="theme-color" content="#E6F1FA">
<script>document.documentElement.classList.add("js")</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preload" href="assets/fonts/space.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="sky.css?v=6">${opts.css ? '\n<link rel="stylesheet" href="' + opts.css + '">' : ''}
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
<script src="sky.js?v=6"></script>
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
  const lobes="M13 0C11.8333 0.666667 7.66667 2.66667 6 4C4.33333 5.33333 3.83333 6.66667 3 8C2.16667 9.33333 1.5 10.6667 1 12C0.5 13.3333 0.166667 14.6667 0 16C-0.166667 17.3333 -0.166667 18.6667 0 20C0.166667 21.3333 0.5 22.6667 1 24C1.5 25.3333 2 26.66667 3 28C4 29.3333 5.16667 30.6667 7 32C8.83333 33.3333 11.1667 34.6667 14 36C16.8333 37.3333 23.6667 38.6667 24 40C24.3333 41.3333 18.5 42.6667 16 44C13.5 45.3333 10.8333 46.6667 9 48C7.16667 49.3333 6.16667 50.6667 5 52C3.83333 53.3333 2.83333 54.6667 2 56C1.16667 57.3333 0.333333 58.6667 0 60C-0.333333 61.3333 0 62.6667 0 64C0 65.3333 -0.333333 66.6667 0 68C0.333333 69.3333 1.33333 70.6667 2 72C2.66667 73.3333 2.83333 74.6667 4 76C5.16667 77.3333 5 78.6667 9 80C13 81.3333 26 82.6667 28 84C30 85.3333 23.3333 86.6667 21 88C18.6667 89.3333 16.3333 90.6667 14 92C11.6667 93.3333 8.83333 94.6667 7 96C5.16667 97.3333 4 98.6667 3 100C2 101.333 1.5 102.667 1 104C0.5 105.333 0.166667 106.667 0 108C-0.166667 109.333 -0.166667 110.667 0 112C0.166667 113.333 0.666667 114.667 1 116C1.33333 117.333 1.16667 118.667 2 120C2.83333 121.333 4.33333 122.5 6 124C7.66667 125.5 11 128.167 12 129L71 129L71 78C88 76 99 70 99 60 99 50 88 44 71 44L71 0Z";
  const leaf="M120.5 0L115.4 0C104 4.5 84 15 74 29C71.5 33 71 40 71 48L71 74C71.5 80 74 87 79 92C86 99 96 103 108 105.5L120.5 107Z";
  /* eyes measured off the reference lockup: field-coloured disc r13.5 with a
     smaller disc (r9.6) punched out to the right, which leaves the crescent */
  const R = 13.5, PR = 9.6, DX = 13.4, DY = -0.5;
  const eyes = [[37.5, 59], [92.6, 59]];
  const n = prEyeN++;
  const defs = eyes.map((e,i) => `<clipPath id="prEye${n}${i}"><circle cx="${e[0]}" cy="${e[1]}" r="${R}"/></clipPath>`).join('');
  const eyeShapes = eyes.map((e,i) =>
    `<g clip-path="url(#prEye${n}${i})"><circle cx="${e[0]}" cy="${e[1]}" r="${R}" fill="var(--pr-field,#FFE064)"/>` +
    `<circle cx="${e[0]+DX}" cy="${e[1]+DY}" r="${PR}" fill="currentColor"/></g>`).join('');
  return `<svg viewBox="0 0 121 130" role="img" aria-label="CPF practice mark"><defs>${defs}</defs>
  <g fill="currentColor">
    <path d="${lobes}"/>
    <path d="${leaf}"/>
  </g>
  ${eyeShapes}
</svg>`;
};
const PRMARK = prMark();
const practice = head('Practice \u00b7 CEUC103',
  MCQ_DATA.length + ' single-answer MCQs on the CEUC103 syllabus. ' +
  'One question at a time, with a review at the end.','Practice',
  {css:'practice.css?v=3', bodyClass:'practice-page'}) + `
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
<script src="sky.js?v=6"></script>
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
