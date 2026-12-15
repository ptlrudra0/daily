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
  <p class="micro">${extra||'CEUC103 · EEUD101'}</p>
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
        <a class="t" href="${it.u}" target="_blank" rel="noopener"><span class="i num">${pad(n)}</span><span>${esc(it.t)}</span><span class="x" aria-hidden="true">↗</span></a>
        <button class="tick" type="button" aria-pressed="false" aria-label="Mark ${esc(it.t)} as done"><svg viewBox="0 0 24 24" fill="none" stroke="#E6F1FA" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></button>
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

const MSQ = [
 {
  "u": "Unit 1",
  "q": "Which of these are boundary test cases for a field that accepts 1 to 12?",
  "o": [
   "0",
   "1",
   "12",
   "13"
  ],
  "a": [
   0,
   1,
   2,
   3
  ],
  "why": "The boundary values are the edges of the accepted range and the values just outside it. 1 and 12 are the valid boundaries, 0 and 13 the invalid ones, and testing all four is what catches an off-by-one comparison."
 },
 {
  "u": "Unit 2",
  "q": "Which of these are compile-time errors in C?",
  "o": [
   "a missing semicolon",
   "an undeclared variable",
   "an unterminated string literal",
   "division by zero while the program runs"
  ],
  "a": [
   0,
   1,
   2
  ],
  "why": "The first three stop the compiler: a missing semicolon is a syntax error, an undeclared variable a semantic error, an unterminated string a lexical error. Division by zero happens while the program runs, so it is a run-time error."
 },
 {
  "u": "Unit 3",
  "q": "Which statements about arrays in C are true?",
  "o": [
   "the first element is at index 0",
   "the array name used in an expression gives the address of the first element",
   "the compiler checks every index against the bounds",
   "a two-dimensional array is stored row by row"
  ],
  "a": [
   0,
   1,
   3
  ],
  "why": "C numbers elements from 0 and does not check bounds at all, which is why an out-of-range index quietly reads or writes other memory. A 2-D array is laid out row by row, so the element after a[0][3] is a[1][0]."
 },
 {
  "u": "Unit 4",
  "q": "Which are true about passing data to functions in C?",
  "o": [
   "a plain parameter receives a copy of the value",
   "a pointer parameter can change the caller's variable",
   "passing a struct always passes it by reference",
   "recursion needs a base case to stop"
  ],
  "a": [
   0,
   1,
   3
  ],
  "why": "C passes everything by value. A pointer is itself passed by value, but writing through it reaches the caller's variable. A struct passed to a function is copied in full unless you pass a pointer to it. Recursion without a base case runs until the stack is exhausted."
 },
 {
  "u": "Unit 5",
  "q": "Which are true about memory obtained from malloc?",
  "o": [
   "it comes from the heap",
   "it is released automatically when the function returns",
   "free returns the block to the heap",
   "malloc returns NULL when it cannot allocate"
  ],
  "a": [
   0,
   2,
   3
  ],
  "why": "Heap memory lasts until it is freed, which is why a missing free is a leak. Stack memory is the kind that disappears when the function returns. malloc returns NULL on failure, so the return value must be checked before use."
 },
 {
  "u": "Unit 6",
  "q": "Which are true about struct and union?",
  "o": [
   "every member of a struct has its own storage",
   "the members of a union share the same storage",
   "a union is as large as its largest member",
   "a struct never contains padding"
  ],
  "a": [
   0,
   1,
   2
  ],
  "why": "A union holds one member at a time, all starting at the same address, so it is as large as its largest member. Padding and alignment can make a struct larger than the sum of its members."
 },
 {
  "u": "Unit 7",
  "q": "Which of these are standard C file operations?",
  "o": [
   "fopen",
   "fclose",
   "fscanf",
   "malloc"
  ],
  "a": [
   0,
   1,
   2
  ],
  "why": "fopen opens a stream, fclose closes it and fscanf reads formatted data from it. malloc allocates memory and has nothing to do with files."
 }
];

const practice = head('Practice \u00b7 CEUC103','Ten single-answer MCQs and seven multiple-select questions on the CEUC103 syllabus. Move between them with the numbers; your answers stay where you left them.','Practice') + `
  <div class="section-heading">
    <h2>Practice.</h2>
    <p>Ten single-answer MCQs and seven multiple-select questions on the CEUC103 syllabus. Jump between them with the numbers at the top; an answer you give stays put when you move. Study practice only: the paper's own format is not published, so nothing here claims the exam uses these.</p>
  </div>
  <div class="toolbar">
    <span class="readout" id="qscore" aria-live="polite">0 of ${QS.length + MSQ.length} checked</span>
    <button class="text-link plain" id="qreset" type="button">Start again</button>
  </div>
  <div class="quiz-bar" id="qbar">
    <span class="readout" id="qpos">Question 1 of ${QS.length + MSQ.length}</span>
    <span class="readout" id="qkind">One answer</span>
    <div class="qmap" id="qmap" role="group" aria-label="Jump to a question"></div>
    <span class="q-legend"><b class="fill">1</b>right <b>2</b>wrong <b style="border-style:dashed">3</b>not checked</span>
  </div>
  <div id="qstage"></div>
  <div class="quiz-nav">
    <button class="btn" id="qprev" type="button">Back</button>
    <button class="btn" id="qnext" type="button">Next</button>
    <button class="btn" id="qfinish" type="button">Finish and review</button>
  </div>
  <div id="qreview" hidden></div>
  <script>window.QUIZ = {mcq: ${JSON.stringify(QS.map((q0,i)=>spread(q0,i)))}, msq: ${JSON.stringify(MSQ)}};</script>
` + foot('CEUC103 \u00b7 practice');

/* ---------------- materials ---------------- */
const FILES=[
 ['CPF','One page, the whole syllabus','every unit on one page, plain lines · PDF · 140 KB · 1 page','ceuc103-one-page-sheet.pdf'],
 ['CPF','Revision plan: today into tomorrow','hour by hour from this afternoon to the 1:15 pm paper; says plainly that the format is unverified · PDF · 83 KB · 1 page','ceuc103-revision-plan.pdf'],
 ['CPF','Syntax and snippets bank','every construct the syllabus names, with the trap that costs marks · PDF · 229 KB · 8 pages','ceuc103-syntax-and-snippets.pdf'],
 ['CPF','What the question bank asks','counts from the 292-question bank: per-unit questions, marks and shapes. Not a prediction, not the paper format · PDF · 85 KB · 2 pages','ceuc103-question-bank-counts.pdf'],
 ['CPF','Mock paper: all seven units','v2, 50 marks, with key · PDF · 129 KB · 5 pages','ceuc103-mock-all-units.pdf'],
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
