
/**
 * Utradi Trader - Frontend demo signal engine
 * - Deterministic, per-candle signals for 5s/30s/1m/2m/5m using a synthetic series
 * - Plug-in point for real market data (engineMode=custom)
 */
const els = {
  themeToggle: document.getElementById('themeToggle'),
  themeName: document.getElementById('themeName'),
  start: document.getElementById('start'),
  scan: document.getElementById('scan'),
  tf: document.getElementById('tf'),
  platform: document.getElementById('platform'),
  marketStatus: document.getElementById('marketStatus'),
  currentBox: document.getElementById('currentBox'),
  nextBox: document.getElementById('nextBox'),
  signalBox: document.getElementById('signalBox'),
  remark: document.getElementById('remark'),
  engineMode: document.getElementById('engineMode')
};

// THEME
const applyTheme = () => {
  const light = document.body.classList.contains('light');
  document.getElementById('themeName').textContent = light ? 'Light' : 'Dark';
};
document.getElementById('themeToggle').addEventListener('click', ()=>{
  document.body.classList.toggle('light'); applyTheme();
});
applyTheme();

// UTILS
const hash = s => {
  let h = 0; for (let i=0;i<s.length;i++){ h = (h<<5) - h + s.charCodeAt(i); h |= 0; }
  return Math.abs(h);
};
const ema = (series, len) => {
  const k = 2/(len+1);
  let e = series[0];
  for (let i=1;i<series.length;i++){ e = series[i]*k + e*(1-k); }
  return e;
};
const rsi = (series, len=7) => {
  let gains=0, losses=0;
  for (let i=1;i<=len;i++){
    const d = series[series.length-i]-series[series.length-i-1];
    if (d>=0) gains+=d; else losses+=-d;
  }
  const rs = losses===0 ? 100 : gains/losses;
  const v = 100 - (100/(1+rs));
  return Math.max(0, Math.min(100, v));
};

// Synthetic feed for offline demo (deterministic per candle)
function synthOHLC(pair, tfMs, bars=20){
  const now = Date.now();
  const baseIndex = Math.floor(now / tfMs);
  const out = [];
  let lastClose = (hash(pair) % 1000) / 10 + 100; // base price
  for (let i=bars; i>0; i--){
    const idx = baseIndex - i;
    const seed = hash(pair + '|' + tfMs + '|' + idx);
    const drift = ((seed % 100) - 50) / 500; // -0.1 .. +0.1
    const range = ((seed >> 3) % 100) / 100; // 0..1
    const open = lastClose;
    const close = open + drift;
    const high = Math.max(open, close) + range*0.2;
    const low  = Math.min(open, close) - range*0.2;
    out.push({t: idx*tfMs, o: open, h: high, l: low, c: close});
    lastClose = close;
  }
  return out;
}

// Signal rule: basic trend + momentum
function makeSignal(bars){
  const closes = bars.map(b=>b.c);
  const e3 = ema(closes.slice(-6), 3);
  const e6 = ema(closes.slice(-12), 6);
  const r = rsi(closes.slice(-8), 7);
  let market='fair';
  if (Math.abs(e3-e6) > 0.04 && (r>60 || r<40)) market='safe';
  if (Math.abs(e3-e6) < 0.01) market='bad';
  let dir='wait';
  if (e3>e6 && r>55) dir='buy';
  else if (e3<e6 && r<45) dir='sell';
  return {dir, market, e3, e6, r};
}

function paintSignal(sig){
  const {dir, market} = sig;
  const ms = els.marketStatus;
  ms.className='market ' + (market==='safe' ? 'safe' : market==='bad' ? 'bad' : 'fair');
  ms.textContent = 'Market: ' + (market==='safe'?'Good':market==='bad'?'Risky':'Fair');

  const setBox=(el,cls,text)=>{ el.className='box '+cls; el.textContent=text; };
  if (dir==='buy'){ setBox(els.signalBox,'buy','BUY ↑'); els.remark.textContent='Signal for Entry — Trade Now'; }
  else if (dir==='sell'){ setBox(els.signalBox,'sell','SELL ↓'); els.remark.textContent='Signal for Entry — Trade Now'; }
  else { setBox(els.signalBox,'callout','WAIT'); els.remark.textContent='No clear edge — wait'; }
}

function paintCandles(cur, nxt){
  const fmt = b => (b.c>b.o ? 'Bullish' : 'Bearish');
  const cls = b => (b.c>b.o ? 'buy' : 'sell');
  els.currentBox.className = 'box ' + cls(cur);
  els.nextBox.className = 'box neutral';
  els.currentBox.textContent = fmt(cur);
  els.nextBox.textContent = '—';
}

let running=false;
document.getElementById('start').addEventListener('click', ()=>{
  const list = document.getElementById('pairList');
  const selected = list.dataset.selected;
  if(!selected){ alert('Please select a currency pair'); return; }
  running=true; els.scan.disabled=false;
  els.remark.textContent = 'Ready — press "Get Signal".';
});

document.getElementById('scan').addEventListener('click', ()=>{
  if(!running) return;
  const list = document.getElementById('pairList');
  const pair = list.dataset.selected;
  const tfMs = parseInt(els.tf.value, 10);

  if (els.engineMode.value === 'demo'){
    const bars = synthOHLC(pair, tfMs, 20);
    const current = bars[bars.length-1];
    const sig = makeSignal(bars);
    paintCandles(current, null);
    paintSignal(sig);
  } else {
    alert('Custom API mode: integrate your broker/feed in script.js (see README).');
  }
});
