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
<link rel="preload" href="assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="sky.css?v=7">${opts.css ? '\n<link rel="stylesheet" href="' + opts.css + '">' : ''}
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
<script src="sky.js?v=7"></script>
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
  const body="M14.5 0.0L72.6 0.0L72.6 29.1C72.6 34.0 72.6 29.5 72.7 29.6L72.9 29.8L73.2 29.6C73.5 29.0 74.1 27.6 74.9 26.2C75.8 24.8 77.2 22.6 78.3 21.1C79.4 19.6 80.5 18.5 81.5 17.4C82.4 16.3 83.3 15.4 84.3 14.5C85.3 13.5 86.4 12.5 87.3 11.7C88.3 10.9 89.0 10.4 90.0 9.7C91.0 9.0 92.1 8.2 93.3 7.5C94.5 6.8 96.1 5.9 97.1 5.4C98.0 4.9 98.5 4.8 99.0 4.6C99.4 4.4 99.2 4.4 99.7 4.2C100.2 3.9 101.4 3.5 101.8 3.4C102.3 3.2 102.2 3.1 102.4 3.0C102.6 3.0 102.9 3.0 103.1 2.9C103.4 2.8 103.6 2.6 103.9 2.5C104.2 2.4 104.4 2.4 104.7 2.4C105.0 2.3 105.2 2.1 105.5 2.0C105.9 1.9 106.2 1.9 106.6 1.8C107.0 1.7 107.5 1.4 107.9 1.3C108.3 1.2 108.4 1.3 108.7 1.2C109.0 1.2 109.1 1.0 109.7 0.9C110.3 0.7 111.7 0.6 112.3 0.6C112.8 0.5 112.7 0.4 113.0 0.3C113.3 0.3 113.6 0.3 113.9 0.2C114.1 0.2 113.2 0.0 114.4 0.0L120.9 0.0L120.9 106.5L118.7 106.5C117.9 106.4 117.0 106.2 116.1 106.1C115.3 106.1 114.3 106.1 113.7 106.1C113.1 106.0 112.9 105.7 112.5 105.7C112.0 105.6 111.7 105.7 111.2 105.6C110.7 105.5 110.1 105.2 109.5 105.1C109.0 105.0 108.6 105.1 108.1 105.0C107.7 104.9 107.2 104.6 106.9 104.5C106.6 104.4 106.7 104.6 106.5 104.5C106.2 104.4 105.7 104.1 105.3 104.0C104.9 103.9 104.5 103.9 104.2 103.8C103.9 103.7 103.7 103.5 103.5 103.4C103.3 103.3 103.0 103.3 102.8 103.2C102.6 103.2 102.3 103.0 102.0 102.9C101.7 102.8 101.5 102.8 101.2 102.7C101.0 102.6 101.0 102.5 100.6 102.3C100.2 102.1 99.6 102.0 98.9 101.7C98.2 101.4 97.2 100.9 96.5 100.5C95.9 100.2 95.4 99.8 95.0 99.6C94.7 99.4 94.6 99.4 94.4 99.3C94.2 99.2 94.1 99.0 93.9 99.0C93.8 98.9 93.7 98.9 93.6 98.9C93.5 98.8 93.3 98.6 93.1 98.5C93.0 98.4 93.5 98.8 92.8 98.4C92.2 98.0 90.3 96.7 89.4 96.0C88.5 95.4 88.3 95.3 87.5 94.6C86.6 93.9 85.3 92.7 84.3 91.8C83.3 90.8 82.5 90.0 81.5 88.9C80.6 87.9 79.3 86.2 78.5 85.3C77.8 84.5 77.9 84.5 77.3 83.6C76.7 82.7 75.6 81.2 74.9 80.0C74.3 78.9 73.6 77.2 73.3 76.7C73.0 76.1 73.1 76.5 73.1 76.4C73.0 76.4 73.0 76.3 72.9 76.4C72.8 76.5 72.6 68.0 72.6 76.9L72.6 129.9L14.3 129.9C4.5 129.9 14.1 129.6 13.9 129.5C13.6 129.4 13.1 129.4 12.8 129.3C12.4 129.2 12.1 128.9 11.8 128.8C11.5 128.7 11.1 128.7 10.9 128.6C10.7 128.5 10.7 128.4 10.5 128.3C10.4 128.2 10.2 128.2 10.0 128.1C9.8 128.0 9.6 127.8 9.4 127.7C9.2 127.6 9.4 127.9 8.9 127.6C8.5 127.3 7.4 126.6 6.8 126.0C6.1 125.4 5.3 124.7 4.8 124.2C4.3 123.7 4.1 123.4 3.6 122.8C3.1 122.2 2.3 120.9 2.0 120.4C1.7 119.9 2.0 120.2 1.8 119.8C1.6 119.4 1.1 118.6 0.9 118.0C0.6 117.3 0.5 116.2 0.3 115.8C0.2 115.3 0.1 116.6 0.0 115.2C-0.1 113.8 -0.1 108.9 0.0 107.5C0.1 106.1 0.2 107.3 0.3 106.8C0.5 106.4 0.7 105.1 0.9 104.7C1.0 104.2 1.2 104.2 1.3 104.0C1.4 103.8 1.3 103.7 1.4 103.4C1.5 103.1 1.7 102.7 2.0 102.2C2.4 101.6 3.0 100.6 3.5 100.0C3.9 99.5 4.2 99.1 4.6 98.6C5.1 98.1 5.5 97.6 6.2 97.1C6.9 96.5 7.8 95.8 8.6 95.3C9.4 94.7 10.3 94.3 10.9 93.9C11.5 93.6 12.0 93.5 12.2 93.3C12.5 93.2 12.1 93.3 12.6 93.0C13.2 92.7 14.7 92.0 15.5 91.6C16.2 91.2 16.5 90.9 16.9 90.7C17.4 90.4 17.9 90.3 18.2 90.1C18.5 90.0 18.5 89.8 18.7 89.7C18.9 89.6 19.0 89.7 19.4 89.5C19.7 89.3 19.5 89.3 20.7 88.6C21.9 88.0 25.4 86.2 26.4 85.7C27.5 85.1 26.8 85.4 26.9 85.3C27.1 85.2 27.1 85.3 27.4 85.1C27.7 84.9 28.4 84.5 28.6 84.3C28.8 84.1 28.7 84.1 28.6 84.0C28.6 83.9 30.2 83.9 28.4 83.8C26.6 83.8 19.8 83.9 17.9 83.8C15.9 83.8 17.2 83.7 16.7 83.6C16.3 83.6 15.8 83.7 15.1 83.5C14.4 83.4 13.4 83.1 12.5 82.8C11.6 82.5 10.6 82.0 9.8 81.7C9.1 81.3 8.7 81.0 8.0 80.6C7.3 80.1 6.4 79.4 5.9 78.9C5.4 78.5 5.2 78.3 4.8 77.8C4.4 77.3 3.8 76.7 3.3 76.0C2.8 75.4 2.2 74.4 2.0 74.0C1.7 73.6 2.0 73.8 1.9 73.6C1.8 73.4 1.5 73.0 1.4 72.8C1.3 72.6 1.4 72.6 1.3 72.4C1.2 72.2 1.0 72.1 0.9 71.6C0.7 71.0 0.4 69.6 0.2 69.2C0.1 68.7 0.0 70.2 0.0 68.8C-0.0 67.5 -0.0 62.4 0.0 61.0C0.0 59.7 0.1 61.1 0.2 60.7C0.4 60.3 0.7 59.3 0.8 58.9C0.9 58.5 0.8 58.5 0.9 58.3C1.0 58.0 1.2 57.7 1.3 57.5C1.4 57.3 1.3 57.3 1.5 56.9C1.7 56.5 2.1 55.7 2.5 55.0C3.0 54.3 3.7 53.3 4.2 52.7C4.6 52.2 4.8 52.0 5.2 51.6C5.6 51.2 6.1 50.7 6.7 50.3C7.2 49.8 7.5 49.6 8.6 48.9C9.8 48.2 12.5 46.6 13.6 46.1C14.6 45.5 14.7 45.6 15.0 45.5C15.3 45.3 15.0 45.3 15.4 45.1C15.8 44.9 16.9 44.4 17.3 44.2C17.6 44.0 16.5 44.5 17.5 44.0C18.5 43.4 22.0 41.6 23.1 41.0C24.3 40.3 23.9 40.4 24.6 40.0C25.3 39.7 26.8 39.0 27.4 38.7C28.0 38.4 28.0 38.4 28.2 38.2L28.6 37.7L28.2 37.4C26.3 37.3 19.3 37.4 17.1 37.4C14.9 37.3 15.4 37.2 14.8 37.1C14.3 37.0 14.0 36.8 13.7 36.7C13.3 36.6 13.1 36.7 12.9 36.6C12.6 36.5 12.4 36.3 12.2 36.2C11.9 36.1 11.5 36.1 11.2 36.0C11.0 35.9 10.8 35.7 10.6 35.6C10.4 35.5 10.5 35.7 10.0 35.4C9.6 35.2 8.8 34.8 8.1 34.3C7.4 33.8 6.3 32.9 5.7 32.4C5.2 31.9 5.3 32.1 4.8 31.4C4.3 30.8 3.1 29.3 2.6 28.6C2.1 28.0 2.1 27.8 2.0 27.6C1.8 27.4 2.1 27.6 1.9 27.2C1.7 26.8 1.1 25.9 0.9 25.2C0.6 24.5 0.5 23.5 0.3 23.1C0.2 22.6 0.1 23.8 0.0 22.4C-0.1 21.1 -0.0 16.1 0.0 14.7C0.0 13.4 0.1 14.9 0.2 14.4C0.4 13.9 0.7 12.4 0.9 11.9C1.0 11.4 1.2 11.5 1.3 11.3C1.4 11.1 1.3 10.9 1.4 10.6C1.5 10.4 1.7 10.0 2.0 9.5C2.3 9.0 2.8 8.2 3.2 7.6C3.7 7.0 4.2 6.4 4.6 5.9C5.1 5.4 5.4 5.1 5.9 4.6C6.4 4.2 7.2 3.5 7.7 3.1C8.2 2.8 8.4 2.6 8.9 2.4C9.4 2.1 10.3 1.6 10.7 1.4C11.0 1.2 10.9 1.4 11.1 1.3C11.3 1.2 11.6 1.0 11.9 0.9C12.3 0.7 12.6 0.8 13.0 0.6C13.4 0.5 14.2 0.2 14.4 0.1C14.7 -0.0 4.8 0.0 14.5 0.0Z";
  /* eyes measured off the reference lockup: field-coloured disc r13.5 with a
     smaller disc (r9.6) punched out to the right, which leaves the crescent */
  const R = 13.5, PR = 9.6, DX = 13.4, DY = -0.5;
  const eyes = [[37.5, 59], [92.6, 59]];
  const n = prEyeN++;
  const defs = eyes.map((e,i) => `<clipPath id="prEye${n}${i}"><circle cx="${e[0]}" cy="${e[1]}" r="${R}"/></clipPath>`).join('');
  const eyeShapes = eyes.map((e,i) =>
    `<g clip-path="url(#prEye${n}${i})"><circle cx="${e[0]}" cy="${e[1]}" r="${R}" fill="var(--pr-field,#FFE064)"/>` +
    `<circle cx="${e[0]+DX}" cy="${e[1]+DY}" r="${PR}" fill="currentColor"/></g>`).join('');
  if(!prMark.sym){
    prMark.sym = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${defs}</defs><symbol id="prMark" viewBox="0 0 121 130"><path fill="currentColor" d="${body}"/>${eyeShapes}</symbol></svg>`;
  }
  return `<svg viewBox="0 0 121 130" role="img" aria-label="CPF practice mark"><use href="#prMark"/></svg>`;
};
const prMarkDefs = () => prMark.sym || '';
const PRMARK = prMark();
const practice = head('Practice \u00b7 CEUC103',
  MCQ_DATA.length + ' single-answer MCQs on the CEUC103 syllabus. ' +
  'One question at a time, with a review at the end.','Practice',
  {css:'practice.css?v=4', bodyClass:'practice-page'}) + `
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
<script src="sky.js?v=7"></script>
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
