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
