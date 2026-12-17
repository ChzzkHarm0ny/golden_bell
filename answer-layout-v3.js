/* Separate layout module. Does not read or write Firebase or modify game state. */
(() => {
  'use strict';
  const p = new URLSearchParams(location.search);
  const bounded = (v, def, lo, hi) => v == null || v === '' || !Number.isFinite(Number(v)) ? def : Math.max(lo,Math.min(hi,Math.round(Number(v))));
  const settings = (params) => ({ fit:params.get('fit')==='manual'?'manual':'fill', size:bounded(params.get('cardSize'),260,120,700), cols:bounded(params.get('cols'),4,1,8), gap:bounded(params.get('cardGap'),12,0,40) });
  if (p.get('role') === 'overlay') {
    const {size,cols,gap,fit}=settings(p);
    if(fit==='manual')document.documentElement.classList.add('gb-manual-width');
    const s=document.documentElement.style;
    s.setProperty('--gb-layout-card',size+'px');
    s.setProperty('--gb-layout-cols',cols);
    s.setProperty('--gb-layout-gap',gap+'px');
    s.setProperty('--gb-layout-grid',(size*cols+gap*(cols-1))+'px');
    return;
  }
  const app=document.getElementById('app');
  if(!app)return;
  function mount(input) {
    if (!input || !input.value || input.parentElement.nextElementSibling?.classList.contains('gb-layout-settings')) return;
    let base; try { base=new URL(input.value,location.href); } catch {return;}
    if(base.origin!==location.origin || base.searchParams.get('role')!=='overlay') return;
    const single=base.searchParams.has('player');
    const key='gb-layout-v3:'+base.pathname+':'+(base.searchParams.get('demo')||'live')+':'+base.searchParams.get('room')+':'+(base.searchParams.get('player')||'all');
    let current=settings(base.searchParams);
    try {const saved=JSON.parse(localStorage.getItem(key)||'null'); if(saved) current=settings(new URLSearchParams({fit:saved.fit,cardSize:saved.size,cols:saved.cols,cardGap:saved.gap}));}catch{}
    const panel=document.createElement('details'); panel.className='gb-layout-settings';
    panel.innerHTML=`<summary>${single?'개인':'전체'} 송출 화면 크기 조정</summary>
      ${single?'':'<label>너비 방식</label><select data-in="fit"><option value="fill">전체 너비 채우기</option><option value="manual">수동 너비</option></select>'}<label>답안 칸 너비 <output data-out="size"></output></label><input aria-label="답안 칸 너비" data-in="size" type="range" min="120" max="700" step="10">
      ${single?'':'<label>가로 배치 칸 수</label><select aria-label="가로 배치 칸 수" data-in="cols">'+Array.from({length:8},(_,i)=>`<option value="${i+1}">${i+1}칸</option>`).join('')+'</select>'}
      <label>칸 사이 간격 <output data-out="gap"></output></label><input aria-label="칸 사이 간격" data-in="gap" type="range" min="0" max="40" step="2">
      <label>1920px 기준 배치 예시 (가로 축소)</label><div class="gb-layout-preview"><div class="gb-preview-grid"></div></div>
      <p class="mini" style="margin:8px 0">참가 인원에 관계없이 크기를 유지합니다. 화면 폭을 초과하면 줄어듭니다. 적용하려면 아래 새 주소를 OBS에 넣으세요.</p>
      <input class="gb-layout-url" aria-label="설정된 송출 주소" readonly>
      <div class="row"><button type="button" class="small primary" data-action="copy">설정 주소 복사</button><a target="_blank" rel="noopener" data-action="open">실제 송출 미리보기</a><button type="button" class="small" data-action="reset">기본값</button></div><div class="mini" aria-live="polite" data-status></div>`;
    const find=(s)=>panel.querySelector(s);
    const urlField=find('.gb-layout-url');
    function update(save=true){
      for (const field of panel.querySelectorAll('[data-in]')) field.value=current[field.dataset.in];
      find('[data-out=size]').textContent=current.size+'px'; find('[data-out=gap]').textContent=current.gap+'px';
      const u=new URL(base);u.searchParams.set('fit',single?'manual':current.fit);u.searchParams.set('cardSize',current.size);u.searchParams.set('cols',single?1:current.cols);u.searchParams.set('cardGap',current.gap);u.searchParams.set('layout','3');
      urlField.value=u.href;find('[data-action=open]').href=u.href;
      const preview=find('.gb-layout-preview'), grid=find('.gb-preview-grid');
      const cols=single?1:current.cols, w=preview.clientWidth||260, factor=Math.max(0,(w-8)/1920), gap=current.gap*factor, card=Math.min(!single&&current.fit==='fill'?Infinity:current.size*factor,Math.max(0,(w-8-gap*(cols-1))/cols));
      grid.style.gridTemplateColumns=`repeat(${cols},${card}px)`;grid.style.gap=gap+'px';
      grid.innerHTML=Array.from({length:single?1:cols},(_,i)=>`<div class="gb-preview-card">${i+1}<i></i></div>`).join('');
      if(save)try{localStorage.setItem(key,JSON.stringify(current));}catch{}
    }
    panel.addEventListener('input',e=>{const k=e.target.dataset.in;if(!k)return;current[k]=k==='fit'?e.target.value:Number(e.target.value);update();});
    find('[data-action=reset]').onclick=()=>{current={fit:'fill',size:260,cols:4,gap:12};update();};
    find('[data-action=copy]').onclick=async()=>{try{await navigator.clipboard.writeText(urlField.value);find('[data-status]').textContent='복사했습니다. OBS 브라우저 소스의 URL을 교체하세요.';}catch{urlField.select();find('[data-status]').textContent=document.execCommand('copy')?'복사했습니다.':'Ctrl+C로 복사하세요.';}};
    panel.addEventListener('toggle',()=>{if(panel.open)update(false);});
    input.parentElement.after(panel);update(false);
  }
  function scan(){mount(document.getElementById('obsLink'));mount(document.getElementById('myOverlay'));}
  new MutationObserver(scan).observe(app,{childList:true,subtree:true});scan();
})();
