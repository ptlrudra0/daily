/* Practice engine: seven unit sets, one question at a time, index, reveal, review. */
(function(){
  var D = window.PRAC;
  var root = document.getElementById('s3view');
  if(!D || !root) return;
  var KEY = 'pr350.v1';
  var S = {screen:'pick', set:null, group:null, len:10, idx:0, picks:{}, checked:{}, flags:{}, revealed:{}};
  try { var raw = localStorage.getItem(KEY); if(raw) S = JSON.parse(raw); } catch(e){}
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function set(){ return D.sets[S.set-1]; }
  function list(){
    if(!set() || !S.group) return [];
    var all = S.group==='mcq' ? set().mcqs : set().long;
    return S.len ? all.slice(0, S.len) : all;
  }
  function answered(q){ return S.group==='mcq' ? S.picks[q.id]!=null : !!S.revealed[q.id]; }
  function right(q){ return S.group==='mcq' && S.picks[q.id]===q.answer_index; }
  function totalMarks(){ return list().reduce(function(a,q){ return a+q.marks; },0); }
  function go(o){ for(var k in o) S[k]=o[k]; save(); render();
    var el=document.getElementById('s3'); if(el && el.scrollIntoView) el.scrollIntoView({block:'start'}); }

  function header(kicker,title,sub){
    return '<div class="s3-head">'+(kicker?'<p class="s3-kicker">'+esc(kicker)+'</p>':'')+'<h1>'+esc(title)+'</h1>'+
           (sub?'<p class="s3-sub">'+sub+'</p>':'')+'</div>';
  }

  function pick(){
    var cards = D.sets.map(function(s){
      return '<button class="s3-set" type="button" data-act="set" data-n="'+s.set+'">'+
        '<span class="s3-set-n">'+('0'+s.unit).slice(-2)+'</span>'+
        '<span class="s3-set-body"><span class="s3-set-t">Unit '+s.unit+' · '+esc(s.unit_title)+'</span>'+
        '<span class="s3-set-m"><b>'+s.question_count+'</b> questions · <b>'+s.marks_total+'</b> marks · 15 MCQ · 35 written</span></span>'+
        '<span class="s3-set-go">Start</span></button>';
    }).join('');
    root.innerHTML = header('', 'Which unit?', 'Seven sets, 50 questions and 127 marks each.')+
      '<div class="s3-sets">'+cards+'</div>'+
      '<p class="s3-note">Study practice only. The paper\u2019s own format is not published, so nothing here claims the exam uses these.</p>';
  }

  function group(){
    var s = set();
    var mcqMarks = s.mcqs.reduce(function(a,q){return a+q.marks;},0);
    var longMarks = s.long.reduce(function(a,q){return a+q.marks;},0);
    var totals = (s.mcqs.length + s.long.length) + ' questions \u00b7 ' + (mcqMarks + longMarks) + ' marks';
    root.innerHTML = '<button class="s3-backtop" type="button" data-act="home">\u2190 Units</button>'+header('Unit '+s.unit, esc(s.unit_title), totals)+
      '<div class="s3-groups">'+
      '<button class="s3-group-card" type="button" data-act="group" data-g="mcq">'+
        '<span class="s3-g-head"><span class="s3-g-t">MCQs</span>'+
        '<span class="s3-g-m">1 mark each · '+mcqMarks+' marks</span></span>'+
        '<span class="s3-g-fig"><span class="s3-g-fig-n">'+s.mcqs.length+'</span>'+
        '<span class="s3-g-fig-l">questions</span></span></button>'+
      '<button class="s3-group-card" type="button" data-act="group" data-g="long">'+
        '<span class="s3-g-head"><span class="s3-g-t">Written</span>'+
        '<span class="s3-g-m">2, 3 and 5 marks · '+longMarks+' marks</span></span>'+
        '<span class="s3-g-fig"><span class="s3-g-fig-n">'+s.long.length+'</span>'+
        '<span class="s3-g-fig-l">questions</span></span></button>'+
      '</div>';
  }

  function length(){
    var s = set(), all = S.group==='mcq' ? s.mcqs.length : s.long.length;
    var opts = [5,10,15].filter(function(n){return n<all;}).concat([all]);
    if(opts.indexOf(S.len)<0){ S.len = opts[opts.length-1]; save(); }
    root.innerHTML = '<button class="s3-backtop" type="button" data-act="backgroup">\u2190 Back</button>'+header('Unit '+s.unit, 'How many questions?', '')+
      '<div class="s3-lens">'+opts.map(function(n){
        return '<button class="s3-len'+(S.len===n?' now':'')+'" type="button" data-act="len" data-n="'+n+'">'+
          (n===all?'All '+all:n)+'</button>';
      }).join('')+'</div>'+
      '<div class="s3-fig"><span class="s3-fig-n">'+S.len+'</span><span class="s3-fig-l">questions</span></div>'+
      '<button class="s3-start" type="button" data-act="start">Start practising</button>';
  }

  function tipFor(q){
    if(S.group==='mcq') return 'Read the scenario twice, then answer only what the task asks. One mark, one pick.';
    var n = (q.marking_points||[]).length;
    return 'This one is worth '+q.marks+'. It has '+n+' marking point'+(n===1?'':'s')+
      ' \u2014 write one clear line for each, in the order the task asks, and name the input and the output explicitly.';
  }

  function p2(n){ return (n<10?'0':'')+n; }

  function run(){
    var items = list(), q = items[S.idx]; if(!q){ S.screen='review'; return render(); }
    var total = items.length, isMcq = S.group==='mcq';
    var pickIdx = S.picks[q.id];
    var shown = isMcq ? !!S.checked[q.id] : !!S.revealed[q.id];
    var s3el = document.getElementById('s3');
    if(s3el) s3el.setAttribute('data-field', String(S.idx % 4)); /* amarillo, rosa, azul, verde */

    var inset = isMcq ? '<div class="qcard-inset">' : '<div class="qcard-inset is-answer">';
    if(isMcq){
      inset += '<div class="qs-opts">'+q.options.map(function(o,i){
        var cls='qs-opt';
        if(shown){ if(i===q.answer_index) cls+=' is-ok'; else if(i===pickIdx) cls+=' is-no'; }
        else if(i===pickIdx) cls+=' is-pick';
        return '<button class="'+cls+'" type="button" data-act="pick" data-i="'+i+'"'+(shown?' tabindex="-1"':'')+'>'+
          '<span class="qs-ot">'+esc(o)+'</span></button>';
      }).join('')+'</div>';
    }
    if(shown && isMcq){
      inset += '<div class="qs-fb" role="status"><p class="qs-fb-t">'+
        (pickIdx===q.answer_index?'Right':'Not this time \u00b7 the answer is '+'ABCD'[q.answer_index])+'</p>'+
        '<p class="qs-fb-b">'+esc(q.answer_text)+'</p></div>';
    } else if(shown){
      inset += '<div class="qs-fb" role="status"><p class="qs-fb-t">Answer</p>'+
        '<p class="qs-fb-b">'+esc(q.solution).replace(/\n/g,'<br>')+'</p>'+
        '<p class="qs-fb-t">Marking points \u00b7 '+q.marks+' mark'+(q.marks===1?'':'s')+'</p>'+
        '<ul class="qs-mp">'+(q.marking_points||[]).map(function(m){return '<li>'+esc(m)+'</li>';}).join('')+'</ul></div>';
    }
    inset += '</div>';

    var label, act, dis='';
    if(isMcq){
      if(!shown){ label='Check'; act='check'; if(pickIdx==null) dis=' disabled'; }
      else { label = S.idx===total-1?'See result':'Next'; act = S.idx===total-1?'finish':'next'; }
    } else {
      if(!shown){ label='Show the answer'; act='reveal'; }
      else { label = S.idx===total-1?'See result':'Next'; act = S.idx===total-1?'finish':'next'; }
    }
    var para = tipFor(q);
    if(shown && (q.sample_input || q.sample_output)){
      para = (q.sample_input?'Sample input: '+q.sample_input+'  ':'')+(q.sample_output?'Sample output: '+q.sample_output:'');
    }
    root.innerHTML =
      '<div class="qs">'+
        '<div class="qs-bar"><span class="qcard-tools">'+
            '<button type="button" data-act="index">Index</button>'+
            '<button type="button" data-act="flag"'+(S.flags[q.id]?' class="on"':'')+'>'+(S.flags[q.id]?'Flagged':'Flag')+'</button>'+
            '<button type="button" data-act="home">Units</button></span></div>'+
        '<article class="qcard '+(q.scenario.length<=90?'is-l1':q.scenario.length<=160?'is-l2':q.scenario.length<=260?'is-l3':'is-l4')+'">'+
        '<div class="qcard-top"><p class="qcard-k">Unit '+q.unit+' \u00b7 Q'+p2(q.unit_q||S.idx+1)+' \u00b7 '+esc(q.difficulty)+' \u00b7 '+q.marks+' mark'+(q.marks===1?'':'s')+'</p>'+
          '<span class="qs-count">'+p2(S.idx+1)+' / '+p2(total)+'</span></div>'+
        '<h2 class="qcard-h">'+esc(q.scenario)+'</h2>'+
        '<p class="qcard-sub">'+esc(q.task)+'</p>'+
        (isMcq||shown ? inset : '')+
        '<div class="qcard-tip"><p class="qcard-tip-k">Tip</p><p class="qcard-tip-p">'+esc(para)+'</p></div>'+
        '<div class="qcard-act">'+
          '<button class="qcard-pill" type="button" data-act="'+act+'"'+dis+'>'+label+'</button>'+
        '</div>'+
      '</article></div>';
  }

  function index(){
    var items = list();
    var cells = items.map(function(q,i){
      var st = right(q) ? ' ok' : (S.group==='mcq' && S.picks[q.id]!=null ? ' no' : (answered(q)?' done':''));
      if(S.flags[q.id]) st+=' flag';
      return '<button class="s3-cell'+st+(i===S.idx?' now':'')+'" type="button" data-act="jump" data-i="'+i+'">'+(i+1)+'</button>';
    }).join('');
    var done = items.filter(answered).length;
    root.innerHTML =
      '<div class="s3-bar"><button class="s3-mini" type="button" data-act="close">\u2190 Back to the question</button>'+
      '<span class="s3-count">'+done+' of '+items.length+' answered</span></div>'+
      header('Unit '+set().unit, 'All questions', '')+
      '<div class="s3-grid">'+cells+'</div>'+
      '<p class="s3-hint">Tick for right, cross for wrong, a dot for answered, a corner dot for flagged.</p>';
  }

  function review(){
    var items = list(), mcq = S.group==='mcq';
    var done = items.filter(answered).length, good = items.filter(right).length;
    var marks = items.reduce(function(a,q){ return a + (mcq ? (right(q)?q.marks:0) : (S.revealed[q.id]?q.marks:0)); }, 0);
    var rows = items.map(function(q,i){
      var st = mcq ? (S.picks[q.id]==null?'Not answered':(right(q)?'\u2713 Right':'\u2717 Wrong')) : (S.revealed[q.id]?'\u2713 Opened':'Not opened');
      return '<button class="s3-row" type="button" data-act="jump" data-i="'+i+'">'+
        '<span class="s3-row-n">'+(i+1)+'</span><span class="s3-row-q">'+esc(q.task).slice(0,96)+'</span>'+
        '<span class="s3-row-s '+(mcq?(right(q)?'ok':(S.picks[q.id]==null?'':'no')):'')+'">'+st+'</span></button>';
    }).join('');
    root.innerHTML = header('Unit '+set().unit, 'Session finished', '')+
      '<div class="s3-score"><p class="s3-score-b">'+(mcq? good+' of '+items.length+' right' : done+' of '+items.length+' opened')+'</p>'+
      '<p class="s3-score-s">'+(mcq? marks+' of '+totalMarks()+' marks' : 'Mark yourself against the marking points')+'</p></div>'+
      '<div class="s3-rows">'+rows+'</div>'+
      '<div class="s3-nav"><button class="s3-btn" type="button" data-act="again">Same set again</button>'+
      '<button class="s3-btn go" type="button" data-act="home">Another unit</button></div>';
  }

  function render(){
    if(document.body) document.body.classList.toggle('is-playing', S.screen!=='pick');
    if(S.screen==='pick') return pick();
    if(S.screen==='group') return group();
    if(S.screen==='length') return length();
    if(S.screen==='index') return index();
    if(S.screen==='review') return review();
    return run();
  }

  root.addEventListener('click', function(e){
    var b = e.target.closest('[data-act]'); if(!b) return;
    var a = b.getAttribute('data-act');
    if(a==='set'){ S.set=+b.getAttribute('data-n'); S.group=null; S.idx=0; S.picks={}; S.checked={}; S.flags={}; S.revealed={}; go({screen:'group'}); }
    else if(a==='group'){ S.group=b.getAttribute('data-g'); S.len=10; S.idx=0; S.picks={}; S.checked={}; S.flags={}; S.revealed={}; go({screen:'length'}); }
    else if(a==='len'){ S.len=+b.getAttribute('data-n'); save(); length(); }
    else if(a==='start'){ go({screen:'run', idx:0}); }
    else if(a==='backgroup'){ go({screen:'group'}); }
    else if(a==='home'){ go({screen:'pick'}); }
    else if(a==='pick'){ var q=list()[S.idx]; if(S.checked[q.id]) return; S.picks[q.id]=+b.getAttribute('data-i'); go({screen:'run'}); }
    else if(a==='check'){ var k=list()[S.idx]; if(S.picks[k.id]==null) return; S.checked[k.id]=true; go({screen:'run'}); }
    else if(a==='finish'){ go({screen:'review'}); }
    else if(a==='reveal'){ var w=list()[S.idx]; S.revealed[w.id]=true; go({screen:'run'}); }
    else if(a==='flag'){ var f=list()[S.idx]; S.flags[f.id]=!S.flags[f.id]; save(); run(); }
    else if(a==='prev'){ if(S.idx>0) go({idx:S.idx-1}); }
    else if(a==='next'){ if(S.idx<list().length-1) go({idx:S.idx+1}); else go({screen:'review'}); }
    else if(a==='index'){ go({screen:'index'}); }
    else if(a==='close'){ go({screen:'run'}); }
    else if(a==='jump'){ go({screen:'run', idx:+b.getAttribute('data-i')}); }
    else if(a==='again'){ S.picks={}; S.checked={}; S.flags={}; S.checked={}; S.revealed={}; go({screen:'run', idx:0}); }
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var origRender = render;
  render = function(){
    origRender();
    var card = root.querySelector('.qcard');
    if(card && window.Motion && !reduce){
      window.Motion.animate(card, {opacity:[0,1], transform:['translateY(8px)','translateY(0)']}, {duration:0.2, easing:[0.2,0,0,1]});
    }
  };
  render();
})();
