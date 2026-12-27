/* 副业图谱 — 渲染与交互
   数据来自 assets/data.js（由 scripts/build_data.py 生成） */
(function () {
  'use strict';

  var A = window.ATLAS;
  if (!A) { console.error('ATLAS 数据未加载'); return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function compact(n) {
    if (n >= 100000000) return (n / 100000000).toFixed(1) + ' 亿';
    if (n >= 10000) return (n / 10000).toFixed(1) + ' 万';
    return fmt(n);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── 滚动入场 ───────────────────────────────────────────────── */
  var io = ('IntersectionObserver' in window)
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;

  function observeAll(root) {
    var nodes = $$('.reveal', root || document).filter(function (n) { return !n.classList.contains('in'); });
    if (!io) { nodes.forEach(function (n) { n.classList.add('in'); }); return; }
    nodes.forEach(function (n, i) {
      n.style.transitionDelay = Math.min(i % 4, 3) * 55 + 'ms';
      io.observe(n);
    });
  }

  /* ── 顶部进度条 ─────────────────────────────────────────────── */
  var progress = $('#progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if (progress) progress.style.width = (pct * 100).toFixed(2) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Hero 数字 ─────────────────────────────────────────────── */
  var STATS = [
    { num: A.META.repoCount, suffix: '', label: 'GitHub 仓库 · 接口实测' },
    { num: Math.round(A.META.starTotal / 1000) / 10, suffix: '万', label: '星数合计', decimals: 1 },
    { num: A.META.directionCount, suffix: '', label: '个副业方向' },
    { num: A.GLOBAL.length, suffix: '', label: '组全球榜单' }
  ];

  function renderStats() {
    var host = $('#heroStats');
    STATS.forEach(function (s, i) {
      var d = el('div', 'stat');
      d.innerHTML =
        '<span class="stat-num" data-target="' + s.num + '" data-dec="' + (s.decimals || 0) + '">0' +
        (s.suffix ? '<small>' + s.suffix + '</small>' : '') + '</span>' +
        '<span class="stat-label">' + s.label + '</span>';
      host.appendChild(d);
    });
    animateCounters();
  }

  function animateCounters() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('.stat-num').forEach(function (node) {
      var target = parseFloat(node.dataset.target);
      var dec = parseInt(node.dataset.dec || '0', 10);
      var suffix = node.querySelector('small');
      var suffixHTML = suffix ? suffix.outerHTML : '';
      function paint(v) {
        node.innerHTML = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + suffixHTML;
      }
      if (reduce || !('requestAnimationFrame' in window)) { paint(target); return; }
      var start = null, dur = 1100;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - t, 4);
        paint(target * eased);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ── 六个判断模块 ───────────────────────────────────────────── */
  function renderPrinciples() {
    var host = $('#principleGrid');
    A.PRINCIPLES.forEach(function (p) {
      var d = el('article', 'principle reveal');
      d.innerHTML =
        '<div class="principle-n">' + esc(p.n) + '</div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p class="lead">' + esc(p.lead) + '</p>' +
        '<p class="desc">' + esc(p.body) + '</p>' +
        '<p class="foot">' + esc(p.foot) + '</p>';
      host.appendChild(d);
    });
  }

  /* ── 方向库 ─────────────────────────────────────────────────── */
  var state = { cat: 'all', q: '', open: {} };
  var catNames = {};
  A.CATS.forEach(function (c) { catNames[c.id] = c.name; });

  function renderChips() {
    var host = $('#catChips');
    A.CATS.forEach(function (c) {
      var count = c.id === 'all'
        ? A.DIRECTIONS.length
        : A.DIRECTIONS.filter(function (d) { return d.cat === c.id; }).length;
      var b = el('button', 'chip');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', c.id === state.cat ? 'true' : 'false');
      b.dataset.cat = c.id;
      b.innerHTML = esc(c.name) + ' <span style="opacity:.45;font-variant-numeric:tabular-nums">' + count + '</span>';
      b.addEventListener('click', function () {
        state.cat = c.id;
        $$('#catChips .chip').forEach(function (x) {
          x.setAttribute('aria-selected', x.dataset.cat === c.id ? 'true' : 'false');
        });
        renderDirections();
      });
      host.appendChild(b);
    });
  }

  var FIT_LABEL = { 3: '与你高度相关', 2: '与你部分相关', 1: '与现有能力较远' };

  function matches(d) {
    if (state.cat !== 'all' && d.cat !== state.cat) return false;
    if (!state.q) return true;
    var hay = [d.name, d.buyer, d.sell, d.first, d.src, catNames[d.cat]].join(' ').toLowerCase();
    return hay.indexOf(state.q) !== -1;
  }

  function renderDirections() {
    var grid = $('#dirGrid');
    var list = A.DIRECTIONS.filter(matches);
    var frag = document.createDocumentFragment();

    list.forEach(function (d, i) {
      var key = d.name;
      var isOpen = !!state.open[key];
      var card = el('article', 'dir reveal' + (isOpen ? ' open' : ''));
      var dots = '';
      for (var k = 1; k <= 3; k++) dots += '<i class="' + (k <= d.fit ? 'on' : '') + '"></i>';
      card.innerHTML =
        '<div class="dir-top">' +
          '<span class="badge badge-cat">' + esc(catNames[d.cat]) + '</span>' +
          '<span class="badge badge-stage" title="阶段：Ⅰ 小额服务试验 / Ⅱ 小额复用试验 / Ⅲ 较重投入">' + esc(d.stage) + '</span>' +
        '</div>' +
        '<h3>' + esc(d.name) + '</h3>' +
        '<p class="dir-buyer">' + esc(d.buyer) + '</p>' +
        '<div class="dir-body">' +
          '<p class="dir-row"><b>卖什么</b>' + esc(d.sell) + '</p>' +
          '<p class="dir-row"><b>第一步</b>' + esc(d.first) + '</p>' +
        '</div>' +
        '<div class="dir-foot">' +
          '<span class="fit" title="' + esc(FIT_LABEL[d.fit]) + '">' + dots + ' <span>' + esc(FIT_LABEL[d.fit]) + '</span></span>' +
          '<button class="dir-toggle" type="button" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
            (isOpen ? '收起' : '展开') + '</button>' +
        '</div>';

      var btn = card.querySelector('.dir-toggle');
      function toggle(e) {
        e.preventDefault();
        var nowOpen = !card.classList.contains('open');
        card.classList.toggle('open', nowOpen);
        state.open[key] = nowOpen;
        btn.textContent = nowOpen ? '收起' : '展开';
        btn.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
      }
      btn.addEventListener('click', toggle);
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        if (e.target === btn) return;
        toggle(e);
      });

      frag.appendChild(card);
    });

    grid.innerHTML = '';
    grid.appendChild(frag);

    $('#dirCount').textContent = list.length;
    var hint = '';
    if (state.cat !== 'all') hint += ' · ' + catNames[state.cat];
    if (state.q) hint += ' · 关键词「' + state.q + '」';
    $('#dirHint').textContent = hint;
    $('#dirEmpty').hidden = list.length !== 0;

    observeAll(grid);
  }

  function bindSearch() {
    var input = $('#search');
    var t = null;
    input.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        state.q = input.value.trim().toLowerCase();
        renderDirections();
      }, 140);
    });
  }

  /* ── 能力分级 ───────────────────────────────────────────────── */
  function renderGrades() {
    var p = $('#gradeP');
    A.GRADE_P.forEach(function (g) {
      var d = el('div', 'grade-item');
      d.innerHTML =
        '<div class="grade-lv">' + esc(g.lv) + '</div>' +
        '<div>' +
          '<div class="grade-name">' + esc(g.name) + '</div>' +
          '<div class="grade-sell">' + esc(g.sell) + '</div>' +
          '<div class="grade-ex">' + esc(g.ex) + '</div>' +
          '<div class="grade-risk">风险 · ' + esc(g.risk) + '</div>' +
        '</div>';
      p.appendChild(d);
    });

    var a = $('#gradeA');
    A.GRADE_A.forEach(function (g) {
      var d = el('div', 'grade-item');
      d.innerHTML =
        '<div class="grade-lv">' + esc(g.lv) + '</div>' +
        '<div>' +
          '<div class="grade-name">' + esc(g.name) + '</div>' +
          '<div class="grade-ex">' + esc(g.note) + '</div>' +
        '</div>';
      a.appendChild(d);
    });

    var b = $('#gradeBest');
    A.GRADE_BEST.forEach(function (g) {
      var d = el('div', 'best reveal');
      d.innerHTML =
        '<div class="best-a">' + esc(g.name) + '</div>' +
        '<div class="best-w">' + esc(g.what) + '</div>' +
        '<div class="best-y">' + esc(g.why) + '</div>';
      b.appendChild(d);
    });
  }

  /* ── 开源仓库 ───────────────────────────────────────────────── */
  var gstate = { id: 'all' };

  function licText(l) {
    if (l === 'NOASSERTION') return { t: '许可待核', warn: true };
    if (l === 'NONE' || !l) return { t: '无许可', warn: true };
    return { t: l, warn: false };
  }

  function renderRepoSummary() {
    var host = $('#repoSummary');
    var m = A.META;
    host.innerHTML =
      '<div class="rs-item"><span class="rs-num">' + m.repoCount + '</span><span class="rs-label">仓库总数</span></div>' +
      '<div class="rs-item"><span class="rs-num">' + compact(m.starTotal) + '</span><span class="rs-label">星数合计</span></div>' +
      '<div class="rs-item"><span class="rs-num">' + m.groupCount + '</span><span class="rs-label">能力分组</span></div>' +
      '<div class="rs-item"><span class="rs-num">' + esc(m.measuredAt) + '</span><span class="rs-label">接口实测日期</span></div>';
  }

  function renderGroupChips() {
    var host = $('#groupChips');
    var all = el('button', 'chip chip-dark');
    all.type = 'button';
    all.setAttribute('role', 'tab');
    all.setAttribute('aria-selected', 'true');
    all.dataset.id = 'all';
    all.textContent = '全部 ' + A.META.repoCount;
    all.addEventListener('click', function () { setGroup('all'); });
    host.appendChild(all);

    A.GROUPS.forEach(function (g) {
      var b = el('button', 'chip chip-dark');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', 'false');
      b.dataset.id = g.id;
      b.textContent = g.name + ' ' + g.repos.length;
      b.addEventListener('click', function () { setGroup(g.id); });
      host.appendChild(b);
    });
  }

  function setGroup(id) {
    gstate.id = id;
    $$('#groupChips .chip').forEach(function (x) {
      x.setAttribute('aria-selected', x.dataset.id === id ? 'true' : 'false');
    });
    renderRepos();
  }

  function renderRepos() {
    var grid = $('#repoGrid');
    var intro = $('#groupIntro');
    var items, g = null;

    if (gstate.id === 'all') {
      items = A.GROUPS.reduce(function (acc, grp) { return acc.concat(grp.repos); }, []);
      intro.classList.remove('show');
      intro.innerHTML = '';
    } else {
      g = A.GROUPS.filter(function (x) { return x.id === gstate.id; })[0];
      items = g.repos;
      intro.innerHTML =
        '<p><b>这一层是什么</b><br>' + esc(g.point) + '</p>' +
        '<p><b>最低成本切入</b><br>' + esc(g.entry) + '</p>';
      intro.classList.add('show');
    }

    items = items.slice().sort(function (a, b) { return b.stars - a.stars; });

    var frag = document.createDocumentFragment();
    items.forEach(function (r) {
      var l = licText(r.license);
      var card = el('a', 'repo reveal');
      card.href = r.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.innerHTML =
        '<div class="repo-top">' +
          '<span>' + esc(r.lang || 'repo') + '</span>' +
          '<span class="repo-stars">' + fmt(r.stars) + '<span>★</span></span>' +
        '</div>' +
        '<h3>' + esc(r.repo) + '</h3>' +
        '<p>' + esc(r.desc || '（无简介）') + '</p>' +
        '<div class="repo-meta">' +
          '<span class="lic' + (l.warn ? ' warn' : '') + '" title="许可证">' + esc(l.t) + '</span>' +
          '<span>推送 ' + esc(r.pushed) + '</span>' +
        '</div>';
      frag.appendChild(card);
    });

    grid.innerHTML = '';
    grid.appendChild(frag);
    observeAll(grid);
  }

  /* ── 全球榜单 ───────────────────────────────────────────────── */
  function renderGlobal() {
    var host = $('#globalList');
    A.GLOBAL.forEach(function (g) {
      var row = el('div', 'grow reveal');
      row.innerHTML =
        '<div>' +
          '<div class="g-org">' + esc(g.org) + '</div>' +
          '<span class="g-region">' + esc(g.region) + ' · ' + esc(g.kind) + '</span>' +
        '</div>' +
        '<div class="g-year">' + esc(g.year) + '</div>' +
        '<div>' +
          '<div class="g-metric">' + esc(g.metric) + '</div>' +
          '<div class="g-extra">' + esc(g.extra) + '</div>' +
          '<div class="g-src">' + esc(g.src) + '</div>' +
        '</div>' +
        '<div class="g-label">' + esc(g.label) + '</div>';
      host.appendChild(row);
    });

    var f = $('#findings');
    A.FINDINGS.forEach(function (x) {
      var d = el('div', 'finding reveal');
      d.innerHTML = '<h3>' + esc(x.t) + '</h3><p>' + esc(x.b) + '</p>';
      f.appendChild(d);
    });
  }

  /* ── 行动路线 ───────────────────────────────────────────────── */
  function renderRoadmap() {
    var tl = $('#timeline');
    A.ROADMAP.forEach(function (p) {
      var d = el('div', 'tl reveal');
      d.innerHTML =
        '<div class="tl-phase">' + esc(p.phase) + '</div>' +
        '<div class="tl-goal">' + esc(p.goal) + '</div>' +
        '<div class="tl-act">' + esc(p.act) + '</div>';
      tl.appendChild(d);
    });

    var q = $('#quoteList');
    A.QUOTES.forEach(function (x) {
      var d = el('div', 'quote');
      d.innerHTML =
        '<div class="q-tier">' + esc(x.tier) + '</div>' +
        '<div class="q-range">' + esc(x.range) + '</div>' +
        '<div class="q-note">' + esc(x.note) + '</div>';
      q.appendChild(d);
    });

    var s = $('#stopList');
    A.STOPS.forEach(function (x) { s.appendChild(el('li', '', esc(x))); });

    var r = $('#redlineList');
    A.REDLINES.forEach(function (x) { r.appendChild(el('li', '', esc(x))); });
  }

  /* ── 初始化 ─────────────────────────────────────────────────── */
  renderStats();
  renderPrinciples();
  renderChips();
  bindSearch();
  renderDirections();
  renderGrades();
  renderRepoSummary();
  renderGroupChips();
  renderRepos();
  renderGlobal();
  renderRoadmap();

  $('#builtAt').textContent = A.META.builtAt;
  onScroll();
  observeAll(document);
})();
