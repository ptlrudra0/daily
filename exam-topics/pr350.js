/* Practice engine: seven unit sets, one question at a time, index, reveal, review. */
(function(){
  var D = window.PRAC;
  var root = document.getElementById('s3view');
  if(!D || !root) return;
  var KEY = 'pr350.v1';
  var S = {screen:'pick', set:null, group:null, len:10, idx:0, picks:{}, flags:{}, revealed:{}};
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
    return '<div class="s3-head"><p class="s3-kicker">'+esc(kicker)+'</p><h2>'+esc(title)+'</h2>'+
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
    root.innerHTML = header('Practice · CEUC103', 'Which unit?', 'Seven sets, 50 questions and 127 marks each. Pick one to begin.')+
      '<div class="s3-sets">'+cards+'</div>'+
      '<p class="s3-note">Study practice only. The paper\u2019s own format is not published, so nothing here claims the exam uses these.</p>';
  }

  function group(){
    var s = set();
    var mcqMarks = s.mcqs.reduce(function(a,q){return a+q.marks;},0);
    var longMarks = s.long.reduce(function(a,q){return a+q.marks;},0);
    root.innerHTML = header('Unit '+s.unit, esc(s.unit_title), 'Two groups, kept separate. Pick one.')+
      '<div class="s3-groups">'+
      '<button class="s3-group-card" type="button" data-act="group" data-g="mcq"><span class="s3-g-t">MCQs</span>'+
        '<span class="s3-g-m">'+s.mcqs.length+' questions · 1 mark each · '+mcqMarks+' marks</span>'+
        '<span class="s3-g-x">One pick, marked right or wrong straight away.</span></button>'+
      '<button class="s3-group-card" type="button" data-act="group" data-g="long"><span class="s3-g-t">Written</span>'+
        '<span class="s3-g-m">'+s.long.length+' questions · 2, 3 and 5 marks · '+longMarks+' marks</span>'+
        '<span class="s3-g-x">Scenario, task, then the marking scheme when you ask for it.</span></button>'+
      '</div>'+
      '<button class="s3-back" type="button" data-act="home">\u2190 Another unit</button>';
  }

  function length(){
    var s = set(), all = S.group==='mcq' ? s.mcqs.length : s.long.length;
    var opts = [5,10,15].filter(function(n){return n<all;}).concat([all]);
    root.innerHTML = header('Unit '+s.unit, 'How many questions?', 'Short is fine. You can stop whenever you like.')+
      '<div class="s3-lens">'+opts.map(function(n){
        return '<button class="s3-len'+(S.len===n?' now':'')+'" type="button" data-act="len" data-n="'+n+'">'+
          (n===all?'All '+all:n)+'</button>';
      }).join('')+'</div>'+
      '<button class="s3-start" type="button" data-act="start">Start practising</button>'+
      '<button class="s3-back" type="button" data-act="backgroup">\u2190 Back</button>';
  }

  function tipFor(q){
    if(S.group==='mcq') return 'Read the scenario twice, then answer only what the task asks. One mark, one pick.';
    var n = (q.marking_points||[]).length;
    return 'This one is worth '+q.marks+'. It has '+n+' marking point'+(n===1?'':'s')+
      ' \u2014 write one clear line for each, in the order the task asks, and name the input and the output explicitly.';
  }

  function run(){
    var items = list(), q = items[S.idx]; if(!q){ S.screen='review'; return render(); }
    var total = items.length, isMcq = S.group==='mcq';
    var pickIdx = S.picks[q.id];
    var shown = isMcq ? pickIdx!=null : !!S.revealed[q.id];
    var body = '';
    if(isMcq){
      body = '<div class="s3-opts">'+q.options.map(function(o,i){
        var cls='s3-opt';
        if(shown){ if(i===q.answer_index) cls+=' ok'; else if(i===pickIdx) cls+=' no'; }
        return '<button class="'+cls+'" type="button" data-act="pick" data-i="'+i+'"'+(shown?' disabled':'')+'>'+
          '<span class="s3-key">'+'ABCD'[i]+'</span><span>'+esc(o)+'</span></button>';
      }).join('')+'</div>';
      if(shown){
        body += '<div class="s3-fb '+(pickIdx===q.answer_index?'ok':'no')+'">'+
          '<p class="s3-fb-t">'+(pickIdx===q.answer_index?'Right.':'Not this time. The answer is '+'ABCD'[q.answer_index]+'.')+'</p>'+
          '<p class="s3-fb-b">'+esc(q.answer_text)+'</p>'+
          '<p class="s3-src">'+esc(q.source)+'</p></div>';
      }
    } else {
      if(!shown) body = '<button class="s3-reveal" type="button" data-act="reveal"><span class="s3-reveal-t">Show the answer</span><span class="s3-reveal-s">with the marking scheme</span></button>';
      else body = '<div class="s3-ans"><p class="s3-ans-t">Answer</p><p class="s3-ans-b">'+esc(q.solution).replace(/\n/g,'<br>')+'</p>'+
          '<p class="s3-ans-t">Marking points · '+q.marks+' marks</p><ul class="s3-mp">'+
          (q.marking_points||[]).map(function(m){return '<li>'+esc(m)+'</li>';}).join('')+'</ul>'+
          '<p class="s3-src">'+esc(q.source)+'</p></div>';
    }
    var sample = '';
    if(q.sample_input || q.sample_output){
      sample = '<div class="s3-sample">'+(q.sample_input?'<p><span>Sample input</span>'+esc(q.sample_input)+'</p>':'')+
        (q.sample_output?'<p><span>Sample output</span>'+esc(q.sample_output)+'</p>':'')+'</div>';
    }
    root.innerHTML =
      '<div class="s3-bar">'+
        '<button class="s3-mini" type="button" data-act="home">Units</button>'+
        '<span class="s3-count">Question '+(S.idx+1)+' of '+total+'</span>'+
        '<span class="s3-mk">'+q.marks+' mark'+(q.marks===1?'':'s')+'</span>'+
        '<button class="s3-mini'+(S.flags[q.id]?' on':'')+'" type="button" data-act="flag">'+(S.flags[q.id]?'Flagged':'Flag')+'</button>'+
        '<button class="s3-mini" type="button" data-act="index">Index</button>'+
      '</div>'+
      '<div class="s3-card">'+
        '<p class="s3-meta">Unit '+q.unit+' · Q'+q.unit_q+' · '+esc(q.difficulty)+' · '+(q.type==='mcq'?'MCQ':'written')+'</p>'+
        '<p class="s3-scen">'+esc(q.scenario)+'</p>'+
        '<p class="s3-task"><span class="s3-task-k">Task</span>'+esc(q.task)+'</p>'+
        body+sample+
      '</div>'+
      '<div class="s3-tip"><p class="s3-tip-k">How to write this for marks</p><p>'+esc(tipFor(q))+'</p></div>'+
      '<div class="s3-nav">'+
        '<button class="s3-btn" type="button" data-act="prev"'+(S.idx===0?' disabled':'')+'>\u2190 Previous</button>'+
        '<button class="s3-btn'+(S.idx===total-1?'':' go')+'" type="button" data-act="next">'+(S.idx===total-1?'Finish and mark':'Next \u2192')+'</button>'+
      '</div>';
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
      header('Unit '+set().unit, 'All questions', 'Tap any number to jump to it. Green is right, red is wrong, a dot is flagged.')+
      '<div class="s3-grid">'+cells+'</div>'+
      '<div class="s3-legend"><span class="k ok"></span>right <span class="k no"></span>wrong <span class="k done"></span>answered <span class="k flag"></span>flagged</div>';
  }

  function review(){
    var items = list(), mcq = S.group==='mcq';
    var done = items.filter(answered).length, good = items.filter(right).length;
    var marks = items.reduce(function(a,q){ return a + (mcq ? (right(q)?q.marks:0) : (S.revealed[q.id]?q.marks:0)); }, 0);
    var rows = items.map(function(q,i){
      var st = mcq ? (S.picks[q.id]==null?'Not answered':(right(q)?'Right':'Wrong')) : (S.revealed[q.id]?'Revealed':'Not opened');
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
    if(a==='set'){ S.set=+b.getAttribute('data-n'); S.group=null; S.idx=0; S.picks={}; S.flags={}; S.revealed={}; go({screen:'group'}); }
    else if(a==='group'){ S.group=b.getAttribute('data-g'); S.len=10; S.idx=0; S.picks={}; S.flags={}; S.revealed={}; go({screen:'length'}); }
    else if(a==='len'){ S.len=+b.getAttribute('data-n'); save(); length(); }
    else if(a==='start'){ go({screen:'run', idx:0}); }
    else if(a==='backgroup'){ go({screen:'group'}); }
    else if(a==='home'){ go({screen:'pick'}); }
    else if(a==='pick'){ var q=list()[S.idx]; S.picks[q.id]=+b.getAttribute('data-i'); go({screen:'run'}); }
    else if(a==='reveal'){ var w=list()[S.idx]; S.revealed[w.id]=true; go({screen:'run'}); }
    else if(a==='flag'){ var f=list()[S.idx]; S.flags[f.id]=!S.flags[f.id]; save(); run(); }
    else if(a==='prev'){ if(S.idx>0) go({idx:S.idx-1}); }
    else if(a==='next'){ if(S.idx<list().length-1) go({idx:S.idx+1}); else go({screen:'review'}); }
    else if(a==='index'){ go({screen:'index'}); }
    else if(a==='close'){ go({screen:'run'}); }
    else if(a==='jump'){ go({screen:'run', idx:+b.getAttribute('data-i')}); }
    else if(a==='again'){ S.picks={}; S.flags={}; S.revealed={}; go({screen:'run', idx:0}); }
  });

  render();
})();
