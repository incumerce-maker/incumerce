/* STUDIO BLACKOUT — interactions: KR/EN toggle, mobile nav, scroll reveal, Chart.js boards */
(function () {
  'use strict';

  var I18N = window.SB_I18N || { en: {}, charts: { ko: {}, en: {} }, meta: {} };
  var LANG_KEY = 'sb-brand-lang';
  var docEl = document.documentElement;
  var currentLang = 'ko';
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ------------------------------------------------------------------ i18n */
  function cacheKoreanCopy() {
    var i, els;
    els = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < els.length; i++) els[i].dataset.koText = els[i].textContent;
    els = document.querySelectorAll('[data-i18n-alt]');
    for (i = 0; i < els.length; i++) els[i].dataset.koAlt = els[i].getAttribute('alt') || '';
    els = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) els[i].dataset.koAria = els[i].getAttribute('aria-label') || '';
  }

  function setMeta(attr, name, content) {
    var m = document.querySelector('meta[' + attr + '="' + name + '"]');
    if (m) m.setAttribute('content', content);
  }

  function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'ko';
    var en = I18N.en || {};
    docEl.setAttribute('lang', currentLang);
    docEl.setAttribute('data-lang', currentLang);

    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var key = el.getAttribute('data-i18n');
      if (currentLang === 'en') {
        var v = en[key];
        el.textContent = typeof v === 'string' ? v : (el.dataset.koText != null ? el.dataset.koText : el.textContent);
      } else if (el.dataset.koText != null) {
        el.textContent = el.dataset.koText;
      }
    }
    els = document.querySelectorAll('[data-i18n-alt]');
    for (var j = 0; j < els.length; j++) {
      var a = els[j];
      var ak = a.getAttribute('data-i18n-alt');
      var av = currentLang === 'en' ? en[ak] : null;
      a.setAttribute('alt', typeof av === 'string' ? av : (a.dataset.koAlt || ''));
    }
    els = document.querySelectorAll('[data-i18n-aria]');
    for (var k = 0; k < els.length; k++) {
      var r = els[k];
      var rk = r.getAttribute('data-i18n-aria');
      var rv = currentLang === 'en' ? en[rk] : null;
      r.setAttribute('aria-label', typeof rv === 'string' ? rv : (r.dataset.koAria || ''));
    }

    var meta = I18N.meta && I18N.meta[currentLang];
    if (meta) {
      document.title = meta.title;
      setMeta('name', 'description', meta.desc);
      setMeta('property', 'og:title', meta.title);
      setMeta('property', 'og:description', meta.desc);
      setMeta('name', 'twitter:title', meta.title);
      setMeta('name', 'twitter:description', meta.desc);
    }

    var btns = document.querySelectorAll('[data-set-lang]');
    for (var b = 0; b < btns.length; b++) {
      var on = btns[b].getAttribute('data-set-lang') === currentLang;
      btns[b].classList.toggle('is-on', on);
      btns[b].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    if (chartsStarted) buildCharts(true);
  }

  function initLang() {
    var q = null;
    try { q = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
    var stored = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch (e) {}
    var init = (q === 'en' || q === 'ko') ? q : ((stored === 'en' || stored === 'ko') ? stored : 'ko');
    cacheKoreanCopy();

    var btns = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var l = this.getAttribute('data-set-lang');
        var prev = currentLang;
        if (l === prev) return;
        applyLang(l);
        try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
        try {
          var url = new URL(window.location.href);
          if (l === 'en') url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) {}
      });
    }
    applyLang(init);
  }

  /* --------------------------------------------------------------- header */
  function initHeader() {
    var head = document.getElementById('siteHead');
    if (!head) return;
    var onScroll = function () { head.classList.toggle('is-scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMenu() {
    var btn = document.getElementById('menuBtn');
    var nav = document.getElementById('primaryNav');
    var head = document.getElementById('siteHead');
    if (!btn || !nav) return;
    function setMenu(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (head) head.classList.toggle('menu-open', open);
    }
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== nav) { if (t.tagName === 'A') { setMenu(false); break; } t = t.parentNode; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1020) setMenu(false); });
  }

  /* --------------------------------------------------------------- ticker */
  function initTicker() {
    var track = document.getElementById('tickerTrack');
    if (!track) return;
    var items = Array.prototype.slice.call(track.children);
    for (var i = 0; i < items.length; i++) {
      var c = items[i].cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    }
  }

  /* --------------------------------------------------------------- reveal */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add('in');
      return;
    }
    var io = new IntersectionObserver(function (entries, obs) {
      for (var n = 0; n < entries.length; n++) {
        if (entries[n].isIntersecting) {
          entries[n].target.classList.add('in');
          obs.unobserve(entries[n].target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  /* --------------------------------------------------------------- charts */
  var chartsStarted = false;
  var charts = [];
  var FONT = "'Inter','Noto Sans KR',system-ui,sans-serif";
  var GRID = 'rgba(255,255,255,.065)';
  var TICK = '#8e97aa';
  var INK2 = '#c5cad6';
  var GOLD = '#e7b25f';
  var GOLD_HI = '#f6d9a6';
  var EMBER = '#ff7a4a';
  var BLUE = '#7aa2ff';
  var STEEL = '#4f5c76';

  /* Verified figures only (YouTube Studio 28-day report 2026-11-28~12-25, vidIQ mail 2027-01-02, deliverable list 2027-01-02) */
  var DATA = {
    device: [33.0, 5.2, 2.9, 2.0],
    deviceTotal: 43.1,
    traffic: [467, 425, 82, 60],
    countries: [27.4, 4.2, 3.2, 2.7, 2.3, 1.9, 1.6],
    portfolio: [13, 12, 10, 6, 5, 3, 3]
  };

  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function num1(v) { return Number(v).toFixed(1); }

  var SBValueLabels = {
    id: 'sbValueLabels',
    afterDatasetsDraw: function (chart) {
      var opts = chart.options.plugins && chart.options.plugins.sbValueLabels;
      if (!opts || !opts.enabled) return;
      var ctx = chart.ctx;
      var meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data) return;
      ctx.save();
      ctx.font = '600 11.5px ' + FONT;
      ctx.fillStyle = opts.color || '#f1d49a';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      for (var i = 0; i < meta.data.length; i++) {
        var bar = meta.data[i];
        var text = opts.labels && opts.labels[i];
        if (text == null || !bar) continue;
        ctx.fillText(String(text), bar.x + 8, bar.y);
      }
      ctx.restore();
    }
  };

  var SBCenterText = {
    id: 'sbCenterText',
    afterDraw: function (chart) {
      var o = chart.options.plugins && chart.options.plugins.sbCenterText;
      if (!o || !o.enabled) return;
      var meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data || !meta.data.length) return;
      var x = meta.data[0].x;
      var y = meta.data[0].y;
      var ctx = chart.ctx;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f6d9a6';
      ctx.font = "700 30px 'Playfair Display','Noto Serif KR',Georgia,serif";
      ctx.fillText(o.text, x, y - 9);
      ctx.fillStyle = '#8e97aa';
      ctx.font = '500 11px ' + FONT;
      ctx.fillText(o.sub, x, y + 18);
      ctx.restore();
    }
  };

  function showChartFallback() {
    var sec = document.getElementById('metrics');
    if (sec) sec.classList.add('no-charts');
  }

  function destroyCharts() {
    for (var i = 0; i < charts.length; i++) {
      try { charts[i].destroy(); } catch (e) {}
    }
    charts = [];
  }

  function buildCharts(instant) {
    var Chart = window.Chart;
    if (!Chart) { showChartFallback(); return; }
    destroyCharts();
    try {
      var cl = (I18N.charts && I18N.charts[currentLang]) || I18N.charts.ko;
      var isEn = currentLang === 'en';

      Chart.register(SBValueLabels, SBCenterText);
      Chart.defaults.font.family = FONT;
      Chart.defaults.font.size = 12;
      Chart.defaults.color = TICK;
      Chart.defaults.animation = (reduceMotion || instant === true) ? false : { duration: 900, easing: 'easeOutQuart' };
      Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(11,13,19,.96)';
      Chart.defaults.plugins.tooltip.borderColor = 'rgba(231,178,95,.38)';
      Chart.defaults.plugins.tooltip.borderWidth = 1;
      Chart.defaults.plugins.tooltip.titleColor = '#f1f3f7';
      Chart.defaults.plugins.tooltip.bodyColor = '#c5cad6';
      Chart.defaults.plugins.tooltip.padding = 12;
      Chart.defaults.plugins.tooltip.cornerRadius = 10;
      Chart.defaults.plugins.tooltip.displayColors = false;
      Chart.defaults.plugins.legend.labels.color = INK2;

      /* ---- 1. watch time by device (doughnut) ---- */
      var cDevice = document.getElementById('chartDevice');
      if (cDevice) {
        charts.push(new Chart(cDevice, {
          type: 'doughnut',
          data: {
            labels: cl.device.labels,
            datasets: [{
              data: DATA.device,
              backgroundColor: [GOLD, EMBER, BLUE, '#5b6a86'],
              hoverBackgroundColor: [GOLD_HI, '#ff9a72', '#9bb9ff', '#7484a3'],
              borderColor: 'rgba(10,12,17,.92)',
              borderWidth: 3,
              hoverOffset: 5
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '63%',
            layout: { padding: { top: 2, bottom: 0, left: 4, right: 4 } },
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  usePointStyle: true,
                  pointStyle: 'circle',
                  boxWidth: 8,
                  boxHeight: 8,
                  padding: 16,
                  color: INK2,
                  font: { size: 12 },
                  generateLabels: function (chart) {
                    var d = chart.data;
                    var out = [];
                    for (var i = 0; i < d.labels.length; i++) {
                      var bg = d.datasets[0].backgroundColor[i];
                      out.push({
                        text: d.labels[i] + '  ' + num1(d.datasets[0].data[i]) + 'h',
                        fillStyle: bg,
                        strokeStyle: bg,
                        lineWidth: 0,
                        pointStyle: 'circle',
                        hidden: !chart.getDataVisibility(i),
                        index: i,
                        fontColor: INK2
                      });
                    }
                    return out;
                  }
                }
              },
              tooltip: {
                callbacks: {
                  label: function (c) {
                    var v = Number(c.parsed);
                    return ' ' + c.label + ' ' + num1(v) + 'h · ' + (v / DATA.deviceTotal * 100).toFixed(1) + '%';
                  }
                }
              },
              sbCenterText: { enabled: true, text: '43.1h', sub: isEn ? 'total watch time' : '총 시청 시간' }
            }
          }
        }));
      }

      /* ---- 2. traffic source (horizontal bars) ---- */
      var cTraffic = document.getElementById('chartTraffic');
      if (cTraffic) {
        var trLabels = [];
        for (var t = 0; t < DATA.traffic.length; t++) {
          trLabels.push(fmt(DATA.traffic[t]) + (isEn ? ' ' : '') + cl.traffic.unit + ' · ' + cl.traffic.pct[t]);
        }
        charts.push(new Chart(cTraffic, {
          type: 'bar',
          data: {
            labels: cl.traffic.labels,
            datasets: [{
              data: DATA.traffic,
              backgroundColor: [GOLD, EMBER, BLUE, STEEL],
              hoverBackgroundColor: [GOLD_HI, '#ff9a72', '#9bb9ff', '#66718a'],
              borderRadius: 7,
              borderSkipped: false,
              barThickness: 18
            }]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: isEn ? 140 : 112, left: 2, top: 2, bottom: 2 } },
            scales: {
              x: {
                beginAtZero: true,
                grid: { color: GRID, drawTicks: false },
                border: { display: false },
                ticks: { color: TICK, font: { size: 10.5 }, padding: 8, maxTicksLimit: 5 }
              },
              y: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: INK2, font: { size: 12 }, padding: 8 }
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (c) {
                    var i = c.dataIndex;
                    var h = cl.traffic.hours[i];
                    return ' ' + fmt(c.parsed.x) + ' ' + cl.traffic.unit + ' · ' + cl.traffic.pct[i] + (h ? ' · ' + h : '');
                  }
                }
              },
              sbValueLabels: { enabled: true, labels: trLabels, color: '#f1d49a' }
            }
          }
        }));
      }

      /* ---- 3. views by country (horizontal bars) ---- */
      var cCountries = document.getElementById('chartCountries');
      if (cCountries) {
        var cLabels = [];
        for (var n = 0; n < DATA.countries.length; n++) cLabels.push(num1(DATA.countries[n]) + cl.countries.unit);
        charts.push(new Chart(cCountries, {
          type: 'bar',
          data: {
            labels: cl.countries.labels,
            datasets: [{
              data: DATA.countries,
              backgroundColor: [GOLD, '#4f5c76', '#4f5c76', EMBER, '#4f5c76', '#4f5c76', '#4f5c76'],
              hoverBackgroundColor: [GOLD_HI, '#66718a', '#66718a', '#ff9a72', '#66718a', '#66718a', '#66718a'],
              borderRadius: 6,
              borderSkipped: false,
              barThickness: 15
            }]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 54, left: 2, top: 2, bottom: 2 } },
            scales: {
              x: {
                beginAtZero: true,
                suggestedMax: 32,
                grid: { color: GRID, drawTicks: false },
                border: { display: false },
                ticks: { color: TICK, font: { size: 10.5 }, padding: 8, stepSize: 10, callback: function (v) { return v + '%'; } }
              },
              y: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: INK2, font: { size: 12 }, padding: 8 }
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (c) { return ' ' + c.label + ' ' + num1(c.parsed.x) + '%'; }
                }
              },
              sbValueLabels: { enabled: true, labels: cLabels, color: '#f1d49a' }
            }
          }
        }));
      }

      /* ---- 4. IP portfolio distribution (horizontal bars) ---- */
      var cPortfolio = document.getElementById('chartPortfolio');
      if (cPortfolio) {
        var pLabels = [];
        for (var p = 0; p < DATA.portfolio.length; p++) pLabels.push(fmt(DATA.portfolio[p]) + cl.portfolio.units[p]);
        charts.push(new Chart(cPortfolio, {
          type: 'bar',
          data: {
            labels: cl.portfolio.labels,
            datasets: [{
              data: DATA.portfolio,
              backgroundColor: ['#e7b25f', '#e2aa58', '#d9a150', '#cb9549', '#bb8743', '#a87b40', '#7aa2ff'],
              hoverBackgroundColor: ['#f6d9a6', '#f1c67d', '#eab868', '#ddab5f', '#d09c55', '#bf8f50', '#9bb9ff'],
              borderRadius: 6,
              borderSkipped: false,
              barThickness: 14
            }]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: isEn ? 70 : 50, left: 2, top: 2, bottom: 2 } },
            scales: {
              x: {
                beginAtZero: true,
                grid: { color: GRID, drawTicks: false },
                border: { display: false },
                ticks: { color: TICK, font: { size: 10.5 }, padding: 8, precision: 0, maxTicksLimit: 6 }
              },
              y: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: INK2, font: { size: 11.5 }, padding: 8 }
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (c) { return ' ' + c.label + ' ' + fmt(c.parsed.x) + cl.portfolio.units[c.dataIndex]; }
                }
              },
              sbValueLabels: { enabled: true, labels: pLabels, color: '#f1d49a' }
            }
          }
        }));
      }

      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () {
          for (var i = 0; i < charts.length; i++) { try { charts[i].update('none'); } catch (e) {} }
        });
      }
    } catch (err) {
      if (window.console && console.warn) console.warn('[STUDIO BLACKOUT] chart build failed:', err);
      showChartFallback();
    }
  }

  function initCharts() {
    var sec = document.getElementById('metrics');
    if (!sec) return;
    if (typeof window.Chart === 'undefined') {
      /* library may still be loading (defer). Wait until window load, then check once. */
      window.addEventListener('load', function () {
        if (typeof window.Chart === 'undefined') showChartFallback();
      });
    }
    function start() {
      if (chartsStarted) return;
      chartsStarted = true;
      buildCharts(false);
    }
    if (!('IntersectionObserver' in window)) { start(); return; }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { io.disconnect(); start(); break; }
      }
    }, { rootMargin: '360px 0px' });
    io.observe(sec);
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    initLang();      /* caches Korean copy + applies initial language (also draws the charts if started) */
    initHeader();
    initMenu();
    initTicker();
    initReveal();
    initCharts();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
