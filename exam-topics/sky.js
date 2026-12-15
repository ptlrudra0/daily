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

/* ---------- practice: one question at a time, unit filter, answers kept ---------- */
(function(){
  var host = document.getElementById('qstage');
  if(!host || !window.QUIZ) return;

  var esc = function(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  };

  var items = [];
  (window.QUIZ.mcq || []).forEach(function(q){
    items.push({id:q.id, unit:q.unit, ut:q.unit_title, ref:q.syllabus_ref, q:q.question,
                o:q.options, a:[q.answer], why:q.explanation, multi:false});
  });
  (window.QUIZ.msq || []).forEach(function(q){
    items.push({id:q.id, unit:q.unit, ut:q.unit_title, ref:q.syllabus_ref, q:q.question,
                o:q.options, a:q.correct.slice().sort(function(x,y){return x-y;}), why:q.explanation, multi:true});
  });

  var picks = items.map(function(){ return []; });
  var checked = items.map(function(){ return false; });
  var attempts = items.map(function(){ return ''; });
  var revealed = items.map(function(){ return false; });
  var unit = 'all';
  var mode = 'mcq';
  (window.QUIZ.written || []).forEach(function(q){
    items.push({id:q.id, unit:q.unit, ut:q.unit_title||q.topic||'', q:q.scenario||q.question||q.prompt,
      task:q.scenario ? (q.task||'') : '', o:[],
      a:[], why:q.solution||'', mp:q.marking_points||[], multi:false, w:true, sc:false,
      marks:q.marks||null, ref:q.syllabus_ref||''});
  });
  (window.QUIZ.scenario || []).forEach(function(q){
    items.push({id:q.id, unit:+String(q.unit).replace(/\D/g,''), ut:'Scenario' + (q.source ? ' \u00b7 ' + q.source : ''),
      q:q.scenario||'', task:q.task||'', o:[], a:[], why:q.solution||'', mp:q.marking_points||[],
      multi:false, w:true, sc:true, set:q.set||'b1', marks:q.marks||null, ref:q.syllabus_ref||''});
  });
  picks = items.map(function(){ return []; });
  checked = items.map(function(){ return false; });
  attempts = items.map(function(){ return ''; });
  revealed = items.map(function(){ return false; });
  var want = 10;
  var scset = 'all';
  var list = items.map(function(_, i){ return i; });
  var at = 0;

  var pos = document.getElementById('qpos');
  var kind = document.getElementById('qkind');
  var map = document.getElementById('qmap');
  var prev = document.getElementById('qprev');
  var next = document.getElementById('qnext');
  var finish = document.getElementById('qfinish');
  var review = document.getElementById('qreview');
  var readout = document.getElementById('qscore');
  var reset = document.getElementById('qreset');
  var filter = document.getElementById('qfilter');
  var setupPanel = document.getElementById('qsetup');
  var runPanel = document.getElementById('qrun');
  var startBtn = document.getElementById('qstart');
  var setupBack = document.getElementById('qsetup-back');
  var resettools = document.getElementById('qresettools');
  function headOffset(){ var h = document.querySelector('header'); return (h ? h.offsetHeight : 64) + 10; }
  function scrollToTop(el){
    var y = el ? el.getBoundingClientRect().top + window.pageYOffset - headOffset() : 0;
    window.scrollTo({top: Math.max(0, y), behavior:'smooth'});
  }
  function showSetup(){
    if(setupPanel) setupPanel.hidden = false;
    if(runPanel) runPanel.hidden = true;
    if(review){ review.hidden = true; review.innerHTML = ''; }
    if(resettools) resettools.hidden = true;
    scrollToTop(setupPanel);
  }
  function showRun(){
    if(setupPanel) setupPanel.hidden = true;
    if(runPanel) runPanel.hidden = false;
    if(review){ review.hidden = true; review.innerHTML = ''; }
    if(resettools) resettools.hidden = true;
  }
  var toggle = document.getElementById('qtoggle');
  if(toggle) toggle.addEventListener('click', function(){
    var bar = document.getElementById('qbar');
    var open = !bar.classList.contains('qbar-open');
    bar.classList.toggle('qbar-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  var letters = 'ABCDE';

  function same(a, b){
    if(a.length !== b.length) return false;
    for(var i=0;i<a.length;i++){ if(a[i] !== b[i]) return false; }
    return true;
  }
  function isRight(i){ return checked[i] && same(picks[i].slice().sort(), items[i].a); }

  function inMode(it){
    if(mode === 'written') return !!it.w && !it.sc;
    if(mode === 'scenario'){ if(!it.sc) return false; if(scset !== 'all' && it.set !== scset) return false; return true; }
    if(it.w) return false;
    return true;
  }

  function rebuildList(){
    var pool = [];
    for(var i=0;i<items.length;i++){
      if(!inMode(items[i])) continue;
      if(unit !== 'all' && items[i].unit !== unit) continue;
      pool.push(i);
    }
    list = (want > 0 && want < pool.length) ? pool.slice(0, want) : pool;
    if(at >= list.length) at = 0;
    syncLabels(pool.length);
  }

  function syncLabels(available){
    var modeBox = document.getElementById('qmode');
    if(modeBox){
      var n = {all:0, mcq:0, msq:0, written:0, scenario:0}, per = {all:0, mcq:0, msq:0, written:0, scenario:0};
      items.forEach(function(it){
        n.all++; if(it.sc) n.scenario++; else if(it.w) n.written++; else if(it.multi) n.msq++; else n.mcq++;
        if(unit === 'all' || it.unit === unit){ per.all++; if(it.sc) per.scenario++; else if(it.w) per.written++; else if(it.multi) per.msq++; else per.mcq++; }
      });
      [].slice.call(modeBox.querySelectorAll('[data-mode]')).forEach(function(x){
        var m = x.getAttribute('data-mode');
        var c = x.querySelector('.cnt'); if(c) c.textContent = per[m] || '\u2014';
        x.disabled = (m !== 'all' && !per[m]);
      });
      if(filter){
        var counts = {all:0};
        items.forEach(function(it){
          if(!inMode(it)) return;
          counts.all++; counts[it.unit] = (counts[it.unit] || 0) + 1;
        });
        [].slice.call(filter.querySelectorAll('[data-unit]')).forEach(function(x){
          var u = x.getAttribute('data-unit');
          var k = (u === 'all') ? 'all' : +u;
          var c2 = x.querySelector('.cnt'); if(c2) c2.textContent = (counts[k] || 0);
          x.disabled = (u !== 'all' && !counts[k]);
        });
      }
      var lenBox = document.getElementById('qlen');
      if(lenBox){
        [].slice.call(lenBox.querySelectorAll('[data-len]')).forEach(function(x){
          var v = +x.getAttribute('data-len');
          var on = (v === 0 && (want === 0 || want >= available)) || (v === want);
          x.classList.toggle('now', on);
          x.setAttribute('aria-pressed', String(on));
          x.disabled = (v !== 0 && v > available);
        });
      }
      var ci = document.getElementById('qcustom');
      if(ci){
        ci.max = String(available);
        ci.disabled = available === 0;
        if(want > 0) ci.value = String(Math.min(want, available)); else ci.value = '';
      }
      syncSetRow();
      var av = document.getElementById('qavail');
      if(av){
        var label = mode === 'scenario' ? 'scenario problems' : (mode === 'written' ? 'written answers' : 'single answer');
        av.textContent = available + ' available \u00b7 ' + (unit === 'all' ? 'all units' : 'Unit ' + unit) +
          ' \u00b7 ' + label + (want > 0 && want < available ? ' \u00b7 this session ' + want : '');
      }
    }
  }

  var setBox = document.getElementById('qset');
  if(document.readyState !== 'loading'){ /* noop */ }
  function syncSetRow(){
    if(!setBox) return;
    setBox.hidden = (mode !== 'scenario');
    [].slice.call(setBox.querySelectorAll('[data-set]')).forEach(function(x){
      var on = x.getAttribute('data-set') === scset;
      x.classList.toggle('now', on); x.setAttribute('aria-pressed', String(on));
    });
  }
  if(setBox){
    [].slice.call(setBox.querySelectorAll('[data-set]')).forEach(function(b2){
      b2.addEventListener('click', function(){
        scset = b2.getAttribute('data-set');
        syncSetRow(); rebuildList(); at = 0;
        host.hidden = false; render(); tally();
      });
    });
  }

  var custom = document.getElementById('qcustom');
  if(custom){
    var applyCustom = function(){
      var v = parseInt(custom.value, 10);
      if(isNaN(v) || v < 1){ want = 0; }
      else { var mx = +custom.max || 0; want = Math.min(v, mx || v); }
      rebuildList(); at = 0;
      if(review){ review.hidden = true; review.innerHTML = ''; }
      host.hidden = false; render(); tally();
    };
    custom.addEventListener('change', applyCustom);
    custom.addEventListener('input', function(){
      if(custom.value === '') return;
      var v = parseInt(custom.value, 10), mx = +custom.max || 0;
      if(!isNaN(v) && v >= 1 && (!mx || v <= mx)) applyCustom();
    });
  }

  var lenBox2 = document.getElementById('qlen');
  if(lenBox2){
    [].slice.call(lenBox2.querySelectorAll('[data-len]')).forEach(function(b){
      b.addEventListener('click', function(){
        want = +b.getAttribute('data-len');
        rebuildList(); at = 0;
        if(review){ review.hidden = true; review.innerHTML = ''; }
        host.hidden = false;
        render(); tally();
      });
    });
  }

  function chips(){
    if(!map) return;
    var html = '';
    for(var k=0;k<list.length;k++){
      var i = list[k], cls = 'chip';
      if(k === at) cls += ' now';
      if(items[i].w){
        if(revealed[i]) cls += ' rev';
        else if(attempts[i]) cls += ' held';
      } else if(checked[i]) cls += isRight(i) ? ' right' : ' wrong';
      else if(picks[i].length) cls += ' held';
      html += '<button class="' + cls + '" type="button" data-go="' + k + '" aria-label="Question ' + (k+1) +
              '"' + (k === at ? ' aria-current="true"' : '') + '>' + (k+1) + '</button>';
    }
    map.innerHTML = html;
    [].slice.call(map.querySelectorAll('[data-go]')).forEach(function(b){
      b.addEventListener('click', function(){ goTo(+b.getAttribute('data-go')); });
    });
  }

  function tally(){
    if(!readout) return;
    var done = 0, right = 0, written = 0;
    for(var k=0;k<list.length;k++){
      var i = list[k];
      if(items[i].w){ written++; if(revealed[i]) done++; continue; }
      if(!checked[i]) continue;
      done++; if(isRight(i)) right++;
    }
    readout.textContent = written
      ? done + ' of ' + list.length + ' revealed'
      : done + ' of ' + list.length + ' checked' + (done ? ' \u00b7 ' + right + ' right' : '');
  }

  function paintOptions(){
    var i = list[at], it = items[i];
    [].slice.call(host.querySelectorAll('.opt')).forEach(function(b){
      var j = +b.getAttribute('data-i');
      b.classList.remove('correct','wrong','missed');
      if(it.multi){
        b.setAttribute('aria-pressed', String(picks[i].indexOf(j) > -1));
      }
      b.disabled = checked[i];
      if(checked[i]){
        if(it.a.indexOf(j) > -1) b.classList.add('correct');
        else if(picks[i].indexOf(j) > -1) b.classList.add('wrong');
      }
    });
    var why = host.querySelector('.why');
    if(why) why.hidden = !checked[i];
    var chk = host.querySelector('.msq-check');
    if(chk){
      chk.disabled = checked[i] || !picks[i].length;
      chk.textContent = checked[i] ? 'Checked' : 'Check answer';
    }
  }

  function render(){
    var i = list[at], it = items[i];
    if(pos) pos.textContent = 'Question ' + (at+1) + ' of ' + list.length;
    if(kind) kind.textContent = it.w ? (it.marks ? it.marks + ' marks' : 'Written') : (it.multi ? 'Choose all that apply' : 'One answer');
    if(it.w){
      var w = '<section class="q qw">' +
        '<div class="q-head"><span class="q-n">' + (at+1 < 10 ? '0' : '') + (at+1) + '</span>' +
        '<span class="q-u">Unit ' + it.unit + (it.ut ? ' \u00b7 ' + esc(it.ut) : '') + '</span>' +
        '<span class="q-u">' + (it.marks ? it.marks + ' mark' + (it.marks > 1 ? 's' : '') : 'written') + '</span></div>' +
        '<p class="q-t">' + esc(it.q) + '</p>' +
        (it.task ? '<p class="q-t q-task"><b>Your task</b> ' + esc(it.task) + '</p>' : '') +
        '<label class="qw-lab" for="qw-ans">Your answer</label>' +
        '<textarea id="qw-ans" class="qw-ans" rows="6" spellcheck="false" placeholder="Write your answer here. Nothing is graded automatically.">' + esc(attempts[i]) + '</textarea>' +
        '<button class="msq-check qw-reveal" type="button">' + (revealed[i] ? 'Solution shown' : 'Show the worked solution') + '</button>' +
        '<div class="qw-sol"' + (revealed[i] ? '' : ' hidden') + '>' +
          '<p class="qw-h">Worked solution</p><p class="why">' + esc(it.why) + '</p>' +
          (it.mp && it.mp.length ? '<p class="qw-h">Marking points \u00b7 ' + (it.marks || it.mp.length) + ' marks</p><ul class="qw-mp">' +
            it.mp.map(function(p){ return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>' +
        '<p class="qw-note">Practice only, and nothing here is marked automatically. Compare your answer with the marking points above.</p>' +
        '</section>';
      host.innerHTML = w;
      var ta = host.querySelector('#qw-ans');
      if(ta){
        ta.addEventListener('input', function(){ attempts[i] = ta.value; chips(); });
      }
      var rev = host.querySelector('.qw-reveal');
      if(rev){
        rev.disabled = revealed[i];
        rev.addEventListener('click', function(){
          revealed[i] = true; attempts[i] = ta ? ta.value : attempts[i];
          render(); tally(); chips();
        });
      }
      chips(); tally();
      if(prev) prev.disabled = at === 0;
      if(next) next.disabled = at === list.length - 1;
      return;
    }
    var html = '<section class="q">' +
      '<div class="q-head"><span class="q-n">' + (at+1 < 10 ? '0' : '') + (at+1) + '</span>' +
      '<span class="q-u">Unit ' + it.unit + ' \u00b7 ' + esc(it.ut) + '</span>' +
      '<span class="q-u">' + (it.multi ? 'multiple select' : 'single answer') + '</span></div>' +
      '<p class="q-t">' + esc(it.q) + '</p>' +
      '<div class="opts" role="group" aria-label="Answer options">';
    it.o.forEach(function(o, j){
      html += '<button class="opt" type="button" data-i="' + j + '"><span class="k">' + letters[j] +
              '</span><span class="v">' + esc(o) + '</span></button>';
    });
    html += '</div>';
    if(it.multi){
      html += '<button class="msq-check" type="button">Check answer</button>' +
              '<p class="msq-note">Three of the five are right. Select every one you think applies, then check.</p>';
    }
    html += '<p class="why" hidden>' + esc(it.why) + '</p>';
    html += '</section>';
    host.innerHTML = html;

    [].slice.call(host.querySelectorAll('.opt')).forEach(function(b){
      b.addEventListener('click', function(){
        if(checked[i]) return;
        var j = +b.getAttribute('data-i');
        if(items[i].multi){
          var p = picks[i].slice(), k = p.indexOf(j);
          if(k > -1) p.splice(k,1); else p.push(j);
          picks[i] = p.sort(function(x,y){ return x-y; });
          paintOptions(); chips(); tally();
        } else {
          picks[i] = [j];
          checked[i] = true;
          paintOptions(); chips(); tally();
        }
      });
    });
    var chk = host.querySelector('.msq-check');
    if(chk){
      chk.addEventListener('click', function(){
        if(checked[i] || !picks[i].length) return;
        checked[i] = true;
        paintOptions(); chips(); tally();
      });
    }
    paintOptions();
    chips();
    if(prev) prev.disabled = at === 0;
    if(next) next.disabled = at === list.length - 1;
  }

  function goTo(k){
    if(k < 0 || k >= list.length) return;
    at = k;
    if(review) review.hidden = true;
    host.hidden = false;
    render();
    scrollToTop(runPanel || host);
  }

  if(startBtn) startBtn.addEventListener('click', function(){
    rebuildList(); at = 0;
    if(!list.length) return;
    showRun(); render(); tally();
    scrollToTop(runPanel);
  });
  if(setupBack) setupBack.addEventListener('click', showSetup);

  if(prev) prev.addEventListener('click', function(){ goTo(at-1); });
  if(next) next.addEventListener('click', function(){ goTo(at+1); });

  if(filter){
    [].slice.call(filter.querySelectorAll('[data-unit]')).forEach(function(b){
      b.addEventListener('click', function(){
        var u = b.getAttribute('data-unit');
        unit = (u === 'all') ? 'all' : +u;
        [].slice.call(filter.querySelectorAll('[data-unit]')).forEach(function(x){
          x.classList.toggle('now', x === b);
          x.setAttribute('aria-pressed', String(x === b));
        });
        rebuildList(); at = 0;
        if(review){ review.hidden = true; review.innerHTML = ''; }
        host.hidden = false;
        render(); tally();
      });
    });
  }

  var modeBox = document.getElementById('qmode');
  if(modeBox){
    [].slice.call(modeBox.querySelectorAll('[data-mode]')).forEach(function(b){
      b.addEventListener('click', function(){
        mode = b.getAttribute('data-mode');
        [].slice.call(modeBox.querySelectorAll('[data-mode]')).forEach(function(x){
          x.classList.toggle('now', x === b);
          x.setAttribute('aria-pressed', String(x === b));
        });
        rebuildList(); at = 0;
        if(review){ review.hidden = true; review.innerHTML = ''; }
        host.hidden = false;
        render(); tally();
      });
    });
  }

  if(finish) finish.addEventListener('click', function(){
    var mcq = 0, mcqRight = 0, msq = 0, msqRight = 0, rows = '';
    var wrn = 0, scn = 0, revd = 0;
    list.forEach(function(i, k){
      var it = items[i], right = isRight(i);
      if(it.w){
        if(it.sc) scn++; else wrn++;
        if(revealed[i]) revd++;
        var mineW = attempts[i] ? esc(attempts[i]).replace(/\n/g, '<br>') : 'nothing written';
        rows += '<section class="q rev qw' + (revealed[i] ? ' ok' : '') + '">' +
          '<div class="q-head"><span class="q-n">' + (k+1 < 10 ? '0' : '') + (k+1) + '</span>' +
          '<span class="q-u">Unit ' + it.unit + (it.ut ? ' \u00b7 ' + esc(it.ut) : '') + '</span>' +
          '<span class="q-u">' + (it.marks ? it.marks + ' mark' + (it.marks > 1 ? 's' : '') : 'written') + '</span></div>' +
          '<p class="q-t">' + esc(it.q) + '</p>' +
          (it.task ? '<p class="q-t q-task"><b>Your task</b> ' + esc(it.task) + '</p>' : '') +
          '<p class="q-ans">Your answer: <b>' + mineW + '</b></p>' +
          '<p class="qw-h">Worked solution</p><p class="why">' + esc(it.why) + '</p>' +
          (it.mp && it.mp.length ? '<p class="qw-h">Marking points</p><ul class="qw-mp">' +
            it.mp.map(function(p){ return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
          '</section>';
        return;
      }
      if(it.multi){ msq++; if(right) msqRight++; } else { mcq++; if(right) mcqRight++; }
      var mine = picks[i].length ? picks[i].map(function(j){ return letters[j]; }).join(', ') : 'not answered';
      var theirs = it.a.map(function(j){ return letters[j]; }).join(', ');
      rows += '<section class="q rev' + (checked[i] ? (right ? ' ok' : ' no') : '') + '">' +
        '<div class="q-head"><span class="q-n">' + (k+1 < 10 ? '0' : '') + (k+1) + '</span>' +
        '<span class="q-u">Unit ' + it.unit + ' \u00b7 ' + esc(it.ut) + '</span>' +
        '<span class="q-u">' + (it.multi ? 'multiple select' : 'single answer') + '</span></div>' +
        '<p class="q-t">' + esc(it.q) + '</p>' +
        '<p class="q-ans">Your answer: <b>' + mine + '</b> \u00b7 correct: <b>' + theirs + '</b> \u00b7 ' +
        (checked[i] ? (right ? 'right' : 'wrong') : 'not checked') + '</p>' +
        '<p class="why">' + esc(it.why) + '</p></section>';
    });
    var head = '<div class="section-heading"><h2>Review.</h2><p>' +
      (wrn || scn
        ? (revd + ' of ' + (wrn + scn) + ' revealed, with your answer and the marking points' +
           (wrn ? ' \u00b7 ' + wrn + ' written' : '') + (scn ? ' \u00b7 ' + scn + ' scenario' : ''))
        : (mcqRight + ' of ' + mcq + ' single-answer right' + (msq ? ' \u00b7 ' + msqRight + ' of ' + msq + ' multiple-select fully right' : ''))) +
      (unit === 'all' ? '' : ' \u00b7 Unit ' + unit + ' only') + '.</p></div>' +
      '<div class="toolbar"><span class="readout">Every question, your answer and the reason</span>' +
      '<button class="text-link plain" id="qback" type="button">Back to the questions</button></div>';
    review.innerHTML = head + '<div class="sheet">' + rows + '</div>';
    review.hidden = false;
    if(runPanel) runPanel.hidden = true;
    if(resettools) resettools.hidden = false;
    host.hidden = true;
    var back = document.getElementById('qback');
    if(back) back.addEventListener('click', function(){ showRun(); goTo(at); });
    scrollToTop(review);
  });

  if(reset) reset.addEventListener('click', function(){
    picks = items.map(function(){ return []; });
    checked = items.map(function(){ return false; });
    at = 0;
    host.hidden = false;
    rebuildList();
    showSetup(); render(); tally();
  });

  rebuildList();
  render();
  tally();
})();
