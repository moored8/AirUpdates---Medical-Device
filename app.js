const DATE_FMT = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

const els = {
  date: document.getElementById('issue-date'),
  sponsors: document.getElementById('sponsors'),
  topNews: document.getElementById('top-news-list'),
  stocksBody: document.querySelector('#stocks-table tbody'),
  robotics: document.getElementById('robotics-list'),
  ma: document.getElementById('ma-list'),
  ai: document.getElementById('ai-list'),
  asc: document.getElementById('asc-list')
};

async function loadData() {
  const res = await fetch('data/airupdates.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to load data');
  return res.json();
}

function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => {
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v);
  });
  (Array.isArray(children) ? children : [children]).forEach(c => {
    if (c == null) return;
    if (typeof c === 'string') el.appendChild(document.createTextNode(c));
    else el.appendChild(c);
  });
  return el;
}

function renderSponsors(sponsors=[]) {
  els.sponsors.innerHTML = '';
  sponsors.slice(0,2).forEach(s => {
    const box = h('a', { href: s.href || '#', class: 'sponsor', target: '_blank', rel: 'noopener noreferrer' }, [
      h('img', { src: s.logo_url, alt: s.name }),
      h('div', { class: 'meta' }, [
        h('strong', {}, s.name),
        h('span', { class: 'muted' }, s.tagline || '')
      ])
    ]);
    els.sponsors.appendChild(box);
  });
}

function renderTopNews(items=[]) {
  els.topNews.innerHTML = '';
  items.slice(0,5).forEach(i => {
    const li = h('li', {}, [
      h('a', { href: i.url, target: '_blank', rel: 'noopener noreferrer' }, i.title),
      i.source ? h('span', { class: 'muted', style: 'margin-left:6px' }, `(${i.source})`) : null,
      i.summary ? h('div', { class: 'muted', style: 'margin-top:4px' }, i.summary) : null
    ]);
    els.topNews.appendChild(li);
  });
}

function renderBullets(container, items=[]) {
  container.innerHTML = '';
  items.forEach(i => {
    const li = h('li', {}, [
      i.url ? h('a', { href: i.url, target: '_blank', rel: 'noopener noreferrer' }, i.title || i.text) : (i.title || i.text),
      i.source ? h('span', { class: 'muted', style: 'margin-left:6px' }, `(${i.source})`) : null,
      i.summary ? h('div', { class: 'muted', style: 'margin-top:4px' }, i.summary) : null
    ]);
    container.appendChild(li);
  });
}

function renderStocks(stocks={ tickers: [] }) {
  els.stocksBody.innerHTML = '';
  (stocks.tickers || []).forEach(t => {
    const tr = h('tr', {}, [
      h('td', {}, t.symbol || ''),
      h('td', {}, t.company || ''),
      h('td', {}, t.price != null ? String(t.price) : '—'),
      h('td', {}, t.change_1d != null ? String(t.change_1d) : '—'),
      h('td', {}, t.change_wtd != null ? String(t.change_wtd) : '—'),
      h('td', {}, t.change_ytd != null ? String(t.change_ytd) : '—')
    ]);
    els.stocksBody.appendChild(tr);
  });
}

function mountTradingViewWidget(config) {
  const el = document.getElementById('tradingview-widget');
  if (config?.embed_html) { el.innerHTML = config.embed_html; return; }
  const script = document.createElement('script');
  script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js';
  script.async = true;
  script.innerHTML = JSON.stringify({
    symbols: (config?.symbols || [["NYSE:SYK|1D"],["NYSE:MDT|1D"],["NASDAQ:ISRG|1D"],["NYSE:BSX|1D"],["NYSE:ZBH|1D"]]),
    width: "100%", height: "220", locale: "en", colorTheme: "dark", isTransparent: true,
    chartType: "area", autosize: true, showFloatingTooltip: true
  });
  el.innerHTML = '';
  el.appendChild(script);
}

function wirePdfButton() {
  document.getElementById('print-pdf').addEventListener('click', () => window.print());
}

(async function init() {
  try {
    const data = await loadData();
    const date = data.issue_date ? new Date(data.issue_date) : new Date();
    els.date.textContent = `Issue: ${DATE_FMT.format(date)}`;
    renderSponsors(data.sponsors);
    renderTopNews(data.top_news);
    renderStocks(data.stocks);
    renderBullets(els.robotics, data.robotics_updates);
    renderBullets(els.ma, data.ma_highlights);
    renderBullets(els.ai, data.ai_med_devices);
    renderBullets(els.asc, data.asc_outpatient_highlights);
    mountTradingViewWidget(data.tradingview_widget);
    wirePdfButton();
  } catch (err) {
    console.error(err);
    alert('Failed to load newsletter data.');
  }
})();