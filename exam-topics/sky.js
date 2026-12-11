(function(){
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var paused = reduce;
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
    readout.textContent = (shown === undefined ? rows.length : shown) + ' of ' + rows.length + ' topics' + (done ? ' · ' + done + ' done' : '');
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
