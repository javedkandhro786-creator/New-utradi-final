
/* Complete-ish pairs list incl. requested currencies */
const ALL_PAIRS = [
 'EUR/USD','GBP/USD','USD/JPY','USD/CHF','USD/CAD','AUD/USD','NZD/USD',
 'EUR/GBP','EUR/JPY','GBP/JPY','AUD/JPY','CHF/JPY','CAD/JPY','NZD/JPY',
 'EUR/AUD','EUR/CAD','GBP/CHF','AUD/CAD','AUD/CHF','AUD/NZD','NZD/CAD',
 'USD/INR','USD/PKR','USD/BDT','USD/EGP','USD/TRY','USD/MXN','USD/BRL',
 'USD/ZAR','USD/SAR','USD/AED','USD/IDR','USD/THB','USD/SGD','USD/HKD',
 'EUR/INR','GBP/INR','EUR/PKR','GBP/PKR','EUR/BDT','GBP/BDT','EUR/EGP','GBP/EGP'
];

(function initPairs(){
  const list = document.getElementById('pairList');
  const search = document.getElementById('pairSearch');
  function render(filter=''){
    list.innerHTML='';
    const f = filter.trim().toLowerCase();
    ALL_PAIRS.filter(p=>p.toLowerCase().includes(f)).forEach(p=>{
      const b=document.createElement('button'); b.textContent=p;
      b.addEventListener('click',()=>{
        document.querySelectorAll('.pair-list button').forEach(x=>x.classList.remove('active'));
        b.classList.add('active'); b.setAttribute('aria-pressed','true');
        list.dataset.selected=p;
      });
      list.appendChild(b);
    });
  }
  render();
  search.addEventListener('input', e=>render(e.target.value));
})();
