(function(){
  var paused = false;
  var motion = document.getElementById('motion');
  function paintMotion(){
    document.body.classList.toggle('paused', paused);
    if(!motion) return;
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    motion.setAttribute('aria-pressed', String(paused));
  }
  paintMotion();
  if(motion) motion.addEventListener('click', function(){ paused = !paused; paintMotion(); });

  /* topic index: search + tick state */
  var input = document.getElementById('q');
  var rows = [].slice.call(document.querySelectorAll('.row'));
  var blocks = [].slice.call(document.querySelectorAll('.paper-block'));
  var units = [].slice.call(document.querySelectorAll('.unit-block'));
  var readout = document.getElementById('readout');
  var empty = document.getElementById('empty');
  var KEY = 'exam-ticks-v1';
  var ticks = {};
  try { ticks = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e){ ticks = {}; }

  function save(){ try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch(e){} }
  function updateReadout(shown){
    if(!readout) return;
    var done = rows.filter(function(r){ return r.querySelector('.tick').getAttribute('aria-pressed') === 'true'; }).length;
    var next = (shown === undefined ? rows.length : shown) + ' of ' + rows.length + ' topics' + (done ? ' · ' + done + ' done' : '');
    if(readout.textContent && readout.textContent !== next){
      readout.classList.remove('bump'); void readout.offsetWidth; readout.classList.add('bump');
    }
    readout.textContent = next;
  }
  rows.forEach(function(r){
    var tick = r.querySelector('.tick');
    var id = r.getAttribute('data-id');
    if(ticks[id]){ tick.setAttribute('aria-pressed','true'); r.classList.add('done'); }
    tick.addEventListener('click', function(){
      var on = tick.getAttribute('aria-pressed') !== 'true';
      tick.setAttribute('aria-pressed', String(on));
      r.classList.toggle('done', on);
      if(on) ticks[id] = 1; else delete ticks[id];
      save(); updateReadout();
    });
  });
  updateReadout();

  if(input){
    var run = function(){
      var v = input.value.trim().toLowerCase();
      var shown = 0;
      rows.forEach(function(r){
        var hit = !v || r.getAttribute('data-t').indexOf(v) > -1;
        r.classList.toggle('hidden', !hit);
        if(hit) shown++;
      });
      units.forEach(function(u){
        var any = u.querySelectorAll('.row:not(.hidden)').length > 0;
        u.classList.toggle('hidden', !any);
      });
      blocks.forEach(function(b){
        var any = b.querySelectorAll('.row:not(.hidden)').length > 0;
        b.classList.toggle('hidden', !any);
      });
      if(empty) empty.classList.toggle('hidden', shown > 0);
      updateReadout(shown);
    };
    input.addEventListener('input', run);
    input.addEventListener('search', run);
    input.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ input.value=''; run(); } });
  }
})();

/* ---------- next paper, recomputed on load ---------- */
(function(){
  var el = document.getElementById('next');
  if(!el) return;
  var dates = (el.getAttribute('data-dates')||'').split(',').filter(Boolean).map(function(s){
    var p = s.split(':'); return {name:p[1], d:new Date(p[0]+'T09:00:00')};
  });
  var now = new Date();
  var next = null;
  for(var i=0;i<dates.length;i++){ if(dates[i].d >= new Date(now.getFullYear(),now.getMonth(),now.getDate())){ next = dates[i]; break; } }
  if(!next) return;
  var days = Math.round((new Date(next.d.getFullYear(),next.d.getMonth(),next.d.getDate()) - new Date(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
  el.textContent = days === 0 ? next.name + ' is today' : days === 1 ? next.name + ' is tomorrow' : next.name + ' in ' + days + ' days';
})();

/* ---------- practice: one question at a time, answers kept while you move ---------- */
(function(){
  var host = document.getElementById('qstage');
  if(!host || !window.QUIZ) return;

  var items = window.QUIZ.mcq.map(function(q){
    return {u:q.u, q:q.q, o:q.o, a:[q.a], why:q.why, multi:false};
  }).concat(window.QUIZ.msq.map(function(q){
    return {u:q.u, q:q.q, o:q.o, a:q.a.slice().sort(), why:q.why, multi:true};
  }));

  var picks = items.map(function(){ return []; });
  var checked = items.map(function(){ return false; });
  var at = 0;

  var bar = document.getElementById('qbar');
  var pos = document.getElementById('qpos');
  var kind = document.getElementById('qkind');
  var map = document.getElementById('qmap');
  var prev = document.getElementById('qprev');
  var next = document.getElementById('qnext');
  var finish = document.getElementById('qfinish');
  var stage = host;
  var review = document.getElementById('qreview');
  var readout = document.getElementById('qscore');
  var reset = document.getElementById('qreset');

  var letters = 'ABCDE';

  function same(a, b){
    if(a.length !== b.length) return false;
    for(var i=0;i<a.length;i++){ if(a[i] !== b[i]) return false; }
    return true;
  }
  function isRight(i){ return checked[i] && same(picks[i].slice().sort(), items[i].a); }

  function chips(){
    if(!map) return;
    var html = '';
    for(var i=0;i<items.length;i++){
      var cls = 'chip';
      if(i === at) cls += ' now';
      if(checked[i]) cls += isRight(i) ? ' right' : ' wrong';
      else if(picks[i].length) cls += ' held';
      html += '<button class="' + cls + '" type="button" data-go="' + i + '" aria-label="Question ' + (i+1) +
              '"' + (i === at ? ' aria-current="true"' : '') + '>' + (i+1) + '</button>';
    }
    map.innerHTML = html;
    [].slice.call(map.querySelectorAll('[data-go]')).forEach(function(b){
      b.addEventListener('click', function(){ goTo(+b.getAttribute('data-go')); });
    });
  }

  function tally(){
    if(!readout) return;
    var done = 0, right = 0, mcq = 0, mcqRight = 0, msq = 0, msqRight = 0;
    for(var i=0;i<items.length;i++){
      if(!checked[i]) continue;
      done++;
      if(items[i].multi){ msq++; if(isRight(i)){ msqRight++; right++; } }
      else { mcq++; if(isRight(i)){ mcqRight++; right++; } }
    }
    readout.textContent = done + ' of ' + items.length + ' checked' + (done ? ' \u00b7 ' + right + ' right' : '');
  }

  function paintOptions(){
    var it = items[at];
    var opts = [].slice.call(stage.querySelectorAll('.opt'));
    opts.forEach(function(b){
      var i = +b.getAttribute('data-i');
      b.classList.remove('correct','wrong','missed');
      b.disabled = checked[at];
      if(it.multi){
        b.setAttribute('aria-pressed', String(picks[at].indexOf(i) > -1));
        if(checked[at]){
          if(it.a.indexOf(i) > -1) b.classList.add('correct');
          else if(picks[at].indexOf(i) > -1) b.classList.add('wrong');
          b.disabled = true;
        }
      } else {
        if(checked[at]){
          if(i === it.a[0]) b.classList.add('correct');
          else if(picks[at].indexOf(i) > -1) b.classList.add('wrong');
          b.disabled = true;
        }
      }
    });
    var why = stage.querySelector('.why');
    if(why) why.hidden = !checked[at];
    var chk = stage.querySelector('.msq-check');
    if(chk){
      chk.disabled = checked[at] || !picks[at].length;
      chk.textContent = checked[at] ? 'Checked' : 'Check answer';
    }
  }

  function render(){
    var it = items[at];
    if(pos) pos.textContent = 'Question ' + (at+1) + ' of ' + items.length;
    if(kind) kind.textContent = it.multi ? 'Choose all that apply' : 'One answer';
    var html = '<section class="q">' +
      '<div class="q-head"><span class="q-n">' + (at+1 < 10 ? '0' : '') + (at+1) + '</span>' +
      '<span class="q-u">' + it.u + '</span>' +
      '<span class="q-u">' + (it.multi ? 'multiple select' : 'single answer') + '</span></div>' +
      '<p class="q-t">' + it.q + '</p>' +
      '<div class="opts" role="group" aria-label="Answer options">';
    it.o.forEach(function(o, j){
      html += '<button class="opt" type="button" data-i="' + j + '"><span class="k">' + letters[j] +
              '</span><span class="v">' + o + '</span></button>';
    });
    html += '</div>';
    if(it.multi){
      html += '<button class="msq-check" type="button">Check answer</button>' +
              '<p class="msq-note">More than one option can be right. Select every one you think applies, then check.</p>';
    }
    html += '<p class="why" hidden>' + it.why + '</p>';
    html += '</section>';
    stage.innerHTML = html;

    [].slice.call(stage.querySelectorAll('.opt')).forEach(function(b){
      b.addEventListener('click', function(){
        if(checked[at]) return;
        var i = +b.getAttribute('data-i');
        if(items[at].multi){
          var p = picks[at].slice(), k = p.indexOf(i);
          if(k > -1) p.splice(k,1); else p.push(i);
          picks[at] = p.sort(function(x,y){ return x-y; });
          paintOptions(); chips(); tally();
        } else {
          picks[at] = [i];
          checked[at] = true;
          paintOptions(); chips(); tally();
        }
      });
    });
    var chk = stage.querySelector('.msq-check');
    if(chk){
      chk.addEventListener('click', function(){
        if(checked[at] || !picks[at].length) return;
        checked[at] = true;
        paintOptions(); chips(); tally();
      });
    }
    paintOptions();
    chips();
    if(prev) prev.disabled = at === 0;
    if(next) next.disabled = at === items.length - 1;
  }

  function goTo(i){
    if(i < 0 || i >= items.length) return;
    at = i;
    if(review) review.hidden = true;
    host.hidden = false;
    render();
    window.scrollTo({top: host.getBoundingClientRect().top + window.pageYOffset - 80, behavior:'smooth'});
  }

  if(prev) prev.addEventListener('click', function(){ goTo(at-1); });
  if(next) next.addEventListener('click', function(){ goTo(at+1); });

  if(finish) finish.addEventListener('click', function(){
    var mcq = 0, mcqRight = 0, msq = 0, msqRight = 0, rows = '';
    items.forEach(function(it, i){
      var right = isRight(i);
      if(it.multi){ msq++; if(right) msqRight++; } else { mcq++; if(right) mcqRight++; }
      var mine = picks[i].length ? picks[i].map(function(k){ return letters[k]; }).join(', ') : 'not answered';
      var theirs = it.a.map(function(k){ return letters[k]; }).join(', ');
      rows += '<section class="q rev' + (checked[i] ? (right ? ' ok' : ' no') : '') + '">' +
        '<div class="q-head"><span class="q-n">' + (i+1 < 10 ? '0' : '') + (i+1) + '</span>' +
        '<span class="q-u">' + it.u + '</span>' +
        '<span class="q-u">' + (it.multi ? 'multiple select' : 'single answer') + '</span></div>' +
        '<p class="q-t">' + it.q + '</p>' +
        '<p class="q-ans">Your answer: <b>' + mine + '</b> \u00b7 correct: <b>' + theirs + '</b> \u00b7 ' +
        (checked[i] ? (right ? 'right' : 'wrong') : 'not checked') + '</p>' +
        '<p class="why">' + it.why + '</p></section>';
    });
    var head = '<div class="section-heading"><h2>Review.</h2><p>' + mcqRight + ' of ' + mcq +
      ' single-answer right \u00b7 ' + msqRight + ' of ' + msq + ' multiple-select fully right.</p></div>' +
      '<div class="toolbar"><span class="readout">Every question, your answer and the reason</span>' +
      '<button class="text-link plain" id="qback" type="button">Back to the questions</button></div>';
    review.innerHTML = head + '<div class="sheet">' + rows + '</div>';
    review.hidden = false;
    host.hidden = true;
    var back = document.getElementById('qback');
    if(back) back.addEventListener('click', function(){ goTo(at); });
    window.scrollTo({top: review.getBoundingClientRect().top + window.pageYOffset - 80, behavior:'smooth'});
  });

  if(reset) reset.addEventListener('click', function(){
    picks = items.map(function(){ return []; });
    checked = items.map(function(){ return false; });
    at = 0;
    if(review){ review.hidden = true; review.innerHTML = ''; }
    host.hidden = false;
    render(); tally();
  });

  render();
  tally();
})();
