/* CPF Exam Prep - single page app (registry lives in index.html head) */

function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
/* highlight // comments in C code */
function codeHtml(src){
  return esc(src).split("\n").map(function(line){
    var i = line.indexOf("//");
    if(i >= 0){ return line.slice(0,i) + '<span class="c">' + line.slice(i) + "</span>"; }
    return line;
  }).join("\n");
}
function lsGet(k){ try{ return localStorage.getItem("cpf_"+k); }catch(e){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem("cpf_"+k,v); }catch(e){} }

function doneKey(setId, pracId){ return "done_"+setId+"_"+pracId; }
function isDone(setId, pracId){ return lsGet(doneKey(setId,pracId)) === "1"; }

function setProgress(s){
  var total = s.practicals.length, d = 0;
  s.practicals.forEach(function(p){ if(isDone(s.id, p.id)) d++; });
  return {done:d, total:total, pct: Math.round(100*d/total)};
}

function renderHome(){
  var totalPrac = 0, donePrac = 0;
  window.SETS.forEach(function(s){ var pr = setProgress(s); totalPrac += pr.total; donePrac += pr.done; });
  var pct = Math.round(100*donePrac/totalPrac);
  var h = "";
  h += '<div class="card"><b>Your progress</b><div class="small">'+donePrac+' of '+totalPrac+' practicals marked learned</div><div class="pbar"><div style="width:'+pct+'%;background:#16a34a"></div></div><button class="btn" style="margin-top:10px;width:100%" id="rapidbtn">⚡ Rapid Revision - last-hour facts for every set</button></div>';
  h += "<h2>Practical sets</h2>";
  window.SETS.forEach(function(s){
    var pr = setProgress(s);
    h += '<a href="#/set/'+s.id+'"><div class="card setcard">'
      + '<div class="setnum" style="background:'+s.color+'">'+s.id+'</div>'
      + '<div style="flex:1"><div class="t">'+esc(s.title)+'</div>'
      + '<div class="m">'+s.practicals.length+' practical'+(s.practicals.length>1?"s":"")+' · '+s.hours+' hrs · '+s.co+' · '+s.viva.length+' viva Qs · '+s.quiz.length+' quiz Qs</div>'
      + '<div class="pbar"><div style="width:'+pr.pct+'%;background:'+s.color+'"></div></div>'
      + '</div></div></a>';
  });
  h += '<h2 id="rapid">Rapid revision (read last)</h2>';
  window.SETS.forEach(function(s){
    h += '<details><summary><span class="badge" style="background:'+s.color+'">Set '+s.id+'</span> '+esc(s.title)+'</summary><div class="body">'
      + s.revision.map(function(r){ return '<div class="rev">'+r+'</div>'; }).join("")
      + '</div></details>';
  });
  return h;
}

function renderSet(id){
  var s = window.SETS.filter(function(x){ return x.id === id; })[0];
  if(!s) return "<p>Set not found.</p>";
  var pr = setProgress(s);
  var h = "";
  h += '<div class="crumb"><a href="#/">← All sets</a></div>';
  h += '<div class="card" style="border-top:5px solid '+s.color+'">'
    + '<h2 style="margin-top:0">Set '+s.id+': '+esc(s.title)+'</h2>'
    + '<div class="small">'+s.hours+' hours · '+s.co+'</div>'
    + '<p style="margin-top:8px;font-size:.92rem">'+esc(s.intro)+'</p>'
    + '<div class="pbar"><div style="width:'+pr.pct+'%;background:'+s.color+'"></div></div>'
    + '<div class="small" style="margin-top:4px">'+pr.done+'/'+pr.total+' learned</div></div>';
  if(pr.done === pr.total) h += '<div class="done-banner">Set complete. Nice work!</div>';

  h += "<h2>Learn the practicals</h2>";
  s.practicals.forEach(function(p){
    var done = isDone(s.id, p.id);
    h += '<div class="card prac" style="border-left-color:'+s.color+'">'
      + '<h3>Practical '+p.id+': '+esc(p.title)+'</h3>'
      + '<div class="aim">'+esc(p.aim)+'</div>'
      + '<div class="tag">What you must know</div>'
      + '<ul class="learn">'+ p.learn.map(function(l){ return "<li>"+l+"</li>"; }).join("") +'</ul>'
      + '<div class="tag">The program (read every comment)</div>'
      + '<pre>'+codeHtml(p.code)+'</pre>'
      + '<details><summary>How it works, step by step</summary><div class="body"><ul class="learn">'
      + p.steps.map(function(st){ return "<li>"+st+"</li>"; }).join("") +'</ul></div></details>'
      + '<div class="codetools"><button class="toolbtn" data-copy="'+s.id+'|'+p.id+'">Copy code</button><a class="toolbtn" href="https://onecompiler.com/c" target="_blank" rel="noopener">Run it online &#8599;</a></div>'
      + '<div class="outwin"><div class="outbar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="outtitle">OUTPUT - actually compiled &amp; run with gcc</span></div>'
      + '<pre class="out">'+esc(p.output)+'</pre></div>'
      + '<label class="markrow"><input type="checkbox" data-done="'+s.id+'|'+p.id+'"'+(done?" checked":"")+'> I can write this from memory</label>'
      + '</div>';
  });

  h += "<h2>Viva questions (tap to reveal)</h2>";
  s.viva.forEach(function(v, i){
    h += '<div class="flash" data-flash><div class="q">Q'+(i+1)+'. '+esc(v.q)+'</div><div class="a">'+v.a+'</div><div class="tap">TAP FOR ANSWER</div></div>';
  });

  h += "<h2>Test yourself</h2>";
  h += '<div id="quizbox">'+ quizHtml(s) +'</div>';
  return h;
}

function quizHtml(s){
  var h = "";
  s.quiz.forEach(function(q, qi){
    h += '<div class="quizq" data-q="'+qi+'"><div class="q">'+esc(q.q)+'</div>';
    q.o.forEach(function(opt, oi){
      h += '<button class="opt" data-set="'+s.id+'" data-q="'+qi+'" data-o="'+oi+'">'+esc(opt)+'</button>';
    });
    h += '<div class="why" id="why-'+s.id+'-'+qi+'">'+esc(q.w)+'</div></div>';
  });
  h += '<div class="score" id="score-'+s.id+'">Answer above to see your score</div>';
  return h;
}

function route(){
  var m = location.hash.match(/^#\/set\/(\d+)/);
  var app = document.getElementById("app");
  if(m){ app.innerHTML = renderSet(parseInt(m[1],10)); window.scrollTo(0,0); }
  else { app.innerHTML = renderHome(); }
}

document.addEventListener("click", function(e){
  var f = e.target.closest("[data-flash]");
  if(f){ f.classList.toggle("open"); return; }
  var b = e.target.closest("button.opt");
  if(b){
    var s = window.SETS.filter(function(x){ return x.id === parseInt(b.dataset.set,10); })[0];
    var q = s.quiz[parseInt(b.dataset.q,10)];
    var box = b.parentElement;
    if(box.dataset.answered) return;
    box.dataset.answered = "1";
    var chosen = parseInt(b.dataset.o,10);
    box.querySelectorAll("button.opt").forEach(function(o){
      if(parseInt(o.dataset.o,10) === q.a) o.classList.add("right");
    });
    if(chosen !== q.a) b.classList.add("wrong");
    document.getElementById("why-"+s.id+"-"+b.dataset.q).style.display = "block";
    var total = s.quiz.length, correct = 0, answered = 0;
    document.querySelectorAll('.quizq').forEach(function(qq){
      if(qq.dataset.answered){
        answered++;
        var qi = parseInt(qq.dataset.q,10);
        if(qq.querySelector("button.opt.wrong") === null) correct++;
      }
    });
    var sc = document.getElementById("score-"+s.id);
    if(sc) sc.textContent = answered + "/" + total + " answered · " + correct + " correct";
    return;
  }
});
document.addEventListener("change", function(e){
  var c = e.target.closest("input[data-done]");
  if(c){
    var parts = c.dataset.done.split("|");
    lsSet(doneKey(parts[0],parts[1]), c.checked ? "1" : "0");
  }
});
window.addEventListener("hashchange", route);
route();

document.addEventListener("click", function(e){
  var cb = e.target.closest("[data-copy]");
  if(cb){
    var parts = cb.dataset.copy.split("|");
    var st = window.SETS.filter(function(x){ return x.id === parseInt(parts[0],10); })[0];
    var pr = st.practicals.filter(function(x){ return x.id === parts[1]; })[0];
    var doneCalled = false;
    var done = function(){ if(doneCalled) return; doneCalled = true; cb.textContent = "Copied!"; setTimeout(function(){ cb.textContent = "Copy code"; }, 1500); };
    var legacy = function(){ var ta = document.createElement("textarea"); ta.value = pr.code; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); }catch(err){} document.body.removeChild(ta); done(); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(pr.code).then(done, legacy);
      setTimeout(function(){ if(!doneCalled) legacy(); }, 1200);
    } else legacy();
    return;
  }
  if(e.target && e.target.id === "rapidbtn"){
    var r = document.getElementById("rapid");
    if(r) r.scrollIntoView({behavior:"smooth"});
  }
});
