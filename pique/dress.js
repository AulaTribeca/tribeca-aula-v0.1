;(() => {
  'use strict';
  const tabs=['Avatar','Pelo','Gafas','Extras','Gorros','Disfraz','Gestos','Fondo'];
  const keys=['Personajes','Peinados','Gafas','Accesorios','Sombreros','Disfraces','Expresiones','Fondos'];
  const medals = {4:0,5:1,7:2};
  const reward=['Corona · 1 acierto en una partida completa','Capa real · 5 aciertos en una partida terminada','Supernova · 10 aciertos en una partida terminada'];
  const paths={
    prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
    lock:'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v2',
    shuffle:'M3 6h2c5 0 7 12 13 12h3M18 15l3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3',
    undo:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
    tick:'m4 12 5 5L20 6',
    star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    enter:'M3 12h17M14 6l6 6-6 6'
  };
  const icon=id=>'<svg aria-hidden="true" focusable="false" class="pqd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>';
  window.drawDress=(root,me,flags,save)=>{
    const labels=window.avatarLabels;
    const locked=(tab,i)=>i===7&&tab in medals&&!flags?.[medals[tab]];
    const original=labels.map((options,i)=>{
      const v=me?.look?.[i];return Number.isInteger(v)&&v>=0&&v<options.length&&!locked(i,v)?v:0;
    });
    let look=original.slice(),tab=0,page=Math.floor(look[0]/8),saving=false;
    const form=document.createElement('form');
    form.className='pq-dress';form.noValidate=true;
    form.setAttribute('aria-label','Personaliza tu personaje');
    form.innerHTML=`
      <div class="pqd-body">
        <div class="pqd-player">
          <div class="pqd-preview" aria-label="Tu personaje" role="img"></div>
          <div class="pqd-identity">
            <label>Tu apodo<input autocomplete="off" type="text" spellcheck="false" maxlength="16" minlength="2" placeholder="Elige un apodo" required enterkeyhint="done"></label>
            <div class="pqd-warning" role="alert" hidden></div>
            <p>Otras clases verán tu apodo en el histórico. Evita los datos personales.</p>
          </div>
        </div>
        <div class="pqd-edit">
          <div class="pqd-tools"><strong>Vestuario</strong>
            <button type="button" class="pqd-roll">${icon('shuffle')}Al azar</button>
            <button type="button" class="pqd-undo" aria-label="Restaurar el personaje inicial" title="Restaurar el personaje inicial">${icon('undo')}</button>
          </div>
          <div class="pqd-tabs" role="group" aria-label="Personalización">${tabs.map((name,i)=>'<button type="button" data-pqd-tab="'+i+'" title="'+keys[i]+'">'+name+'</button>').join('')}</div>
          <div class="pqd-gallery" role="group" aria-label="Opciones"></div>
          <div class="pqd-meta">
            <button type="button" class="pqd-prev" aria-label="Personajes anteriores">${icon('prev')}</button>
            <span class="pqd-caption" aria-live="polite"></span>
            <button type="button" class="pqd-next" aria-label="Más personajes">${icon('next')}</button>
          </div>
        </div>
        <div class="pqd-bottom">
          
          <button type="submit" class="pqd-save">Guardar y jugar ${icon('enter')}</button>
        </div>
      </div>`;
    root.replaceChildren(form);
    const get=sel=>form.querySelector(sel);
    const nick=get('input'),preview=get('.pqd-preview'),gallery=get('.pqd-gallery'),caption=get('.pqd-caption'),prev=get('.pqd-prev'),next=get('.pqd-next'),warning=get('.pqd-warning'),go=get('.pqd-save');
    nick.value=me?.nick||'';
    const clearError=()=>{warning.hidden=true;warning.textContent='';nick.removeAttribute('aria-invalid')};
    const fail=(msg,invalid=false)=>{warning.textContent=msg;warning.hidden=false;if(invalid)nick.setAttribute('aria-invalid','true')};
    function status(){
      prev.hidden=next.hidden=tab!==0;
      if(tab===0){
        caption.innerHTML='<span>'+labels[0][look[0]]+'</span><span class="pqd-count">'+(page+1)+' / 3</span>';
      }else if(tab in medals){
        caption.innerHTML=icon(locked(tab,7)?'lock':'star')+'<span>'+reward[medals[tab]]+(!locked(tab,7)?' ✓':'')+'</span>';
      }else{caption.textContent=labels[tab][look[tab]]}
    }
    function render(rebuild=true){
      if(rebuild){
        preview.innerHTML=window.avatarHTML(look,'idle');
        preview.setAttribute('aria-label',look.map((v,i)=>labels[i][v]).join(', '));
      }
      form.querySelectorAll('[data-pqd-tab]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===tab)));
      gallery.setAttribute('aria-label',keys[tab]);
      const first=tab===0?page*8:0;
      gallery.innerHTML=labels[tab].slice(first,first+8).map((label,idx)=>{
        const i=first+idx,trial=look.slice(),blocked=locked(tab,i);trial[tab]=i;
        const chosen=look[tab]===i;
        const title=blocked?'Bloqueado. '+reward[medals[tab]]:label;
        return '<button class="pqd-item" type="button" data-pqd-option="'+i+'" title="'+title+'" aria-label="'+title+'" aria-pressed="'+chosen+'" aria-disabled="'+blocked+'">'+
          '<span class="pqd-face">'+window.avatarHTML(trial,'still')+'</span><span class="pqd-name">'+label+'</span>'+
          (blocked?'<i>'+icon('lock')+'</i>':chosen?'<i>'+icon('tick')+'</i>':'')+'</button>';
      }).join('');
      status();
    }
    function turn(n){
      page=(page+n+3)%3;render(false);
    }
    function newLook(reset){
      look=reset?original.slice():labels.map((options,i)=>{
        const limit=options.length-(locked(i,7)?1:0);
        if([1,2,3,4,5].includes(i)&&Math.random()<.42)return 0;
        return Math.floor(Math.random()*limit);
      });
      page=Math.floor(look[0]/8);render();
    }
    form.addEventListener('click',ev=>{
      if(saving)return;
      const btn=ev.target.closest('button');
      if(!btn||btn.type==='submit')return;
      clearError();
      if(btn.hasAttribute('data-pqd-tab')){
        tab=Number(btn.dataset.pqdTab);page=Math.floor(look[0]/8);render(false);
      }else if(btn.hasAttribute('data-pqd-option')){
        const i=Number(btn.dataset.pqdOption);
        if(locked(tab,i)){
          caption.classList.remove('pqd-highlight');void caption.offsetWidth;caption.classList.add('pqd-highlight');return;
        }
        look[tab]=i;render();
        if(ev.detail===0)get('[data-pqd-option="'+i+'"]')?.focus({preventScroll:true});
      }else if(btn===prev)turn(-1);
      else if(btn===next)turn(1);
      else if(btn.matches('.pqd-roll'))newLook(false);
      else if(btn.matches('.pqd-undo'))newLook(true);
    });
    let swipe=null;
    gallery.addEventListener('touchstart',ev=>{swipe=ev.touches.length===1?ev.touches[0]:null},{passive:true});
    gallery.addEventListener('touchend',ev=>{
      if(!swipe||saving||tab!==0)return;
      const dx=ev.changedTouches[0].clientX-swipe.clientX,dy=ev.changedTouches[0].clientY-swipe.clientY;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx>0?-1:1);
      swipe=null;
    },{passive:true});
    nick.addEventListener('input',clearError);
    form.onsubmit=async ev=>{
      ev.preventDefault();if(saving)return;clearError();
      const nickname=nick.value.normalize('NFC').trim().replace(/ +/g,' ');
      if(!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ._-]{1,15}$/.test(nickname)){
        fail('Elige un apodo de 2 a 16 caracteres que empiece por una letra.',true);return;
      }
      saving=true;nick.blur();nick.readOnly=true;go.disabled=true;const originalLabel=go.innerHTML;go.textContent='Guardando…';
      try{await save({nick:nickname,look:look.slice()})}
      catch(err){fail(err?.message||'No se ha podido guardar. Inténtalo otra vez.')}
      finally{saving=false;nick.readOnly=false;go.disabled=false;go.innerHTML=originalLabel}
    };
    render();
  };
})();
