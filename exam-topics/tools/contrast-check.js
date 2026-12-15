#!/usr/bin/env node
/*
 * Contrast gate for practice.html.
 *
 * Walks every screen of the practice, reads the computed colour and the
 * computed background of every text node, and fails when a pair is under
 * WCAG AA: 4.5:1 for body text, 3:1 for large text (>=24px, or >=18.66px
 * at weight 700 and above).
 *
 * Needs Chrome and puppeteer-core:
 *   CHROME_PATH=/usr/bin/google-chrome \
 *   NODE_PATH=/path/to/node_modules node tools/contrast-check.js
 *
 * Exits 1 when any pair fails, so it can gate a push or a build.
 */
'use strict';
var path = require('path');

var CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
var FILE = process.env.PRACTICE_URL || ('file://' + path.resolve(__dirname, '..', 'practice.html'));
var WIDTHS = (process.env.CONTRAST_WIDTHS || '390,1280').split(',').map(Number);

var puppeteer;
try { puppeteer = require('puppeteer-core'); }
catch (e) {
  console.error('contrast-check: puppeteer-core not found. Set NODE_PATH to a node_modules that has it.');
  process.exit(2);
}

function parse(c) {
  var m = String(c).match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  var p = m[1].split(',').map(function (v) { return parseFloat(v); });
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
}
function lum(c) {
  function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}
function over(fg, bg) {
  var a = fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}
function ratio(a, b) {
  var l1 = lum(a), l2 = lum(b);
  if (l1 < l2) { var t = l1; l1 = l2; l2 = t; }
  return (l1 + 0.05) / (l2 + 0.05);
}

var SCRIPTS = {
  opening: [],
  pick: ['[data-act="set"][data-n="1"]'],
  group: ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]'],
  count: ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]'],
  question: ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]', 'START'],
  revealed: ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]', 'START', '.qs-opt', '.qcard-pill'],
  written_revealed: ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="long"]', 'START', '.qcard-pill'],
  index: ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]', 'START', '[data-act="index"]'],
  review: reviewScript(),
  field1: fieldScript(1),
  field2: fieldScript(2),
  field3: fieldScript(3),
  field4: fieldScript(4)
};

/* one question from each of the four fields, revealed, so rosa, azul and verde are walked too */
function fieldScript(k) {
  var steps = ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]',
    '[data-act="len"][data-n="5"]', '[data-act="start"]'];
  for (var i = 1; i <= k; i++) {
    steps.push('.qs-opts .qs-opt:nth-child(1)'); /* pick */
    steps.push('.qcard-pill');                   /* Check, leaves the answer revealed */
    if (i < k) { steps.push('.qcard-pill'); }    /* Next */
  }
  return steps;
}

/* the review screen: five answers, alternating picks so both a right and a wrong row are on screen */
function reviewScript() {
  var steps = ['[data-act="set"][data-n="1"]', '[data-act="group"][data-g="mcq"]',
    '[data-act="len"][data-n="5"]', '[data-act="start"]'];
  for (var i = 0; i < 5; i++) {
    steps.push('.qs-opts .qs-opt:nth-child(' + (i % 2 + 1) + ')'); /* pick */
    steps.push('.qcard-pill');  /* Check */
    steps.push('.qcard-pill');  /* Next, or See result on the last one */
  }
  return steps;
}

(async function () {
  var browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  var rows = [], failures = 0;
  for (var w of WIDTHS) {
    for (var name of Object.keys(SCRIPTS)) {
      var page = await browser.newPage();
      await page.setViewport({ width: w, height: w < 700 ? 844 : 900 });
      await page.goto(FILE, { waitUntil: 'networkidle0' });
      await page.evaluate(function () { try { localStorage.clear(); } catch (e) {} });
      await page.reload({ waitUntil: 'networkidle0' });
      for (var step of SCRIPTS[name]) {
        if (step === 'START') {
          var lens = await page.$$('.s3-len');
          if (lens.length) { await lens[lens.length - 1].click(); }
          await page.waitForSelector('[data-act="start"]');
          await page.click('[data-act="start"]');
        } else {
          await page.waitForSelector(step);
          await page.click(step);
        }
        await new Promise(function (r) { setTimeout(r, 150); });
      }
      await new Promise(function (r) { setTimeout(r, 900); }); /* let the field transition settle */

      if (name === 'review') {
        var states = await page.evaluate(function () {
          return {
            ok: !!document.querySelector('.s3-row-s.ok'),
            no: !!document.querySelector('.s3-row-s.no'),
            score: !!document.querySelector('.s3-score-b'),
            rows: document.querySelectorAll('.s3-row').length
          };
        });
        if (!states.ok || !states.no || !states.score || states.rows < 2) {
          console.error('contrast-check: the review screen did not reach both row states and the score card ('
            + JSON.stringify(states) + ')');
          process.exitCode = 1;
        }
      }

      var items = await page.evaluate(function () {
        function bgOf(el) {
          var chain = [], node = el;
          while (node && node.nodeType === 1) {
            var cs = getComputedStyle(node);
            chain.push({ c: cs.backgroundColor, o: parseFloat(cs.opacity) });
            node = node.parentElement;
          }
          return chain;
        }
        var out = [];
        document.querySelectorAll('body *').forEach(function (el) {
          var hasText = false;
          for (var n = el.firstChild; n; n = n.nextSibling) {
            if (n.nodeType === 3 && n.nodeValue.trim().length > 1) { hasText = true; break; }
          }
          if (!hasText) return;
          var r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) return;
          var cs = getComputedStyle(el);
          if (cs.visibility === 'hidden' || cs.display === 'none') return;
          out.push({
            text: el.textContent.trim().slice(0, 42),
            tag: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''),
            color: cs.color,
            size: parseFloat(cs.fontSize),
            weight: parseInt(cs.fontWeight, 10) || 400,
            chain: bgOf(el)
          });
        });
        return out;
      });

      items.forEach(function (it) {
        var fg = parse(it.color);
        if (!fg) return;
        // composite the element's own opacity and every ancestor's, then the text over the first opaque background
        // composite the background stack from the page outward: each ancestor's
        // background is blended over what is behind it, so a translucent inset on a
        // coloured card resolves to the colour the eye actually sees
        var chain = it.chain, acc = fg, bg = { r: 23, g: 23, b: 23, a: 1 };
        for (var i = 0; i < chain.length; i++) {
          acc.a *= (isNaN(chain[i].o) ? 1 : chain[i].o);
        }
        for (var j = chain.length - 1; j >= 0; j--) {
          var c = parse(chain[j].c);
          if (!c || c.a === 0) continue;
          bg = over({ r: c.r, g: c.g, b: c.b, a: c.a }, bg);
        }
        bg = { r: bg.r, g: bg.g, b: bg.b, a: 1 };
        var fgOver = over({ r: acc.r, g: acc.g, b: acc.b, a: Math.min(acc.a, 1) }, bg);
        var cr = ratio(fgOver, bg);
        var large = it.size >= 24 || (it.size >= 18.66 && it.weight >= 700);
        var need = large ? 3 : 4.5;
        var pass = cr >= need;
        if (!pass) failures++;
        rows.push({
          w: w, screen: name, tag: it.tag, text: it.text, size: Math.round(it.size * 10) / 10,
          fg: it.color, bg: 'rgb(' + Math.round(bg.r) + ', ' + Math.round(bg.g) + ', ' + Math.round(bg.b) + ')',
          ratio: Math.round(cr * 100) / 100, need: need, pass: pass
        });
      });
      await page.close();
    }
  }
  await browser.close();

  var seen = {}, uniq = [];
  rows.forEach(function (r) {
    var k = [r.w, r.screen, r.tag, r.text, r.fg, r.bg].join('|');
    if (seen[k]) { return; }
    seen[k] = 1; uniq.push(r);
  });
  var head = ['width', 'screen', 'element', 'text', 'size', 'ink', 'ground', 'ratio', 'need', 'result'];
  console.log(head.join('\t'));
  uniq.forEach(function (r) {
    console.log([r.w, r.screen, r.tag, JSON.stringify(r.text), r.size, r.fg, r.bg, r.ratio, r.need, r.pass ? 'pass' : 'FAIL'].join('\t'));
  });
  console.log('\n' + uniq.length + ' text pairs checked, ' + failures + ' failing, ' + rows.length + ' nodes total.');
  process.exit(failures ? 1 : 0);
})().catch(function (e) { console.error(e && e.stack || e); process.exit(2); });
