/* Capa de lectura para recursos de aula. La edición y las láminas viajan con
   el material autorizado. Nunca se solicitan datos desde el visor. */
(() => {
  'use strict';
  const prefix='tribeca-estudo-327:';
  const json=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');

  // Estas funciones se ejecutan dentro del documento de la actividad. Se conserva
  // su navegación, sus imágenes acreditadas, el diccionario y la clave de progreso.
  // Se ejecuta dentro del iframe opaco. Solo guarda el cuaderno de este material.
  function practiceDesk(list, model, changed, art) {
    if(!list?.length)return;
    const host=document.createElement('div');
    host.id=list[0].kind==='extension'?'ampliacion328':'caderno328';document.body.append(host);
    const root=host.attachShadow({mode:'open'});
    const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    const para=x=>String(x??'').split(/\n+/).filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('');
    const href=(url,text)=>/^https:\/\//.test(url)?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>':'';
    const words=s=>(s.match(/\S+/g)||[]).length;
    const notes=list[0].kind==='extension'?(model.ext328??={}):(model.practice328??={});
    const q=s=>root.querySelector(s);
    root.innerHTML=`<style>
      :host{font:1rem/1.58 system-ui;color:#172e29;--ink:#143e36;--paper:#fffdf6;--label:#8b442a;--hair:#d1d9d3}
      *{box-sizing:border-box}[hidden]{display:none!important}
      dialog{overscroll-behavior:contain;overflow:auto;background:var(--paper);color:#152f2b;border:0;border-radius:16px;margin:auto;padding:0;width:min(970px,96vw);max-width:96vw;height:min(960px,95dvh);max-height:95dvh;overflow-wrap:anywhere;box-shadow:0 12px 70px #081c1b33}
      dialog::backdrop{background:#071d19bd}
      header{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px 14px;background:var(--ink);color:white}
      header b,small{font:700 .8em/1.35 system-ui;letter-spacing:.045em}
      header button{background:transparent;color:inherit;border-color:#94b1a9}
      main{width:min(100%,780px);margin:auto;padding:clamp(14px,4vw,36px);padding-bottom:50px}
      main.visual{width:100%}main.visual .text{max-width:720px;margin:auto}
      input,button,textarea,select{font:inherit;color:inherit}button,select{border:1px solid #89a098;background:#fff;border-radius:8px;min-height:44px;padding:.5rem .75rem;cursor:pointer;font-size:max(16px,1em)}
      select{display:block;width:100%;margin:0 0 .9rem}button:disabled{opacity:.5;cursor:default}
      button:hover:not(:disabled),summary:hover{filter:brightness(.92)}:focus-visible{outline:3px solid #d88a36;outline-offset:3px}
      .strong{background:var(--ink);color:white;border-color:var(--ink)}h2,h3{font:600 clamp(1.55rem,4vw,2.1rem)/1.16 Georgia,serif;margin:.45rem 0 1rem;color:#133833}h3{font-size:1.32em}
      .sub,small{color:var(--label)}p{margin:.65em 0}a{color:#145c54;text-underline-offset:.18em}figure{margin:0;min-width:0}
      .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:.7rem 0}
      .pair button{display:block;padding:0;border:none;width:100%;border-radius:8px;background:#142725;cursor:zoom-in;overflow:hidden}
      .pair img{display:block;width:100%;height:clamp(165px,32vw,315px);object-fit:contain}
      figcaption{font-size:.89em;line-height:1.34;padding:.45rem 0}figcaption b{display:block}figcaption .by{display:block;font-size:.88em}
      .thumbs{display:flex;gap:7px;flex-wrap:wrap;margin:1em 0}.thumbs button{min-width:0;flex:1 1 77px;max-width:135px;padding:0;border:0;background:transparent;text-align:left;align-self:start;cursor:zoom-in}
      .thumbs img{width:100%;display:block;height:84px;object-fit:contain;background:#183331;border-radius:6px}.thumbs span{font-size:.82em;line-height:1.22;display:block;margin:.4rem 0}
      .task{font:1.15em/1.49 Georgia,serif}.source,.axes,.review{padding:1em clamp(10px,2.2vw,20px);background:#f0f3ec;border-left:3px solid #538478;margin:1rem 0}.source{background:#f4efe3;border-color:#b88447}
      .source p{font:1.12em/1.53 Georgia,serif}.ref{font-size:.9em}.review{border-radius:4px}.review label{display:flex;gap:9px;align-items:start;padding:.55rem 0;border-top:1px solid var(--hair);cursor:pointer}
      input[type=checkbox]{flex-shrink:0;width:20px;height:20px;accent-color:var(--ink);margin:2px 0}
      details{border-top:1px solid var(--hair);margin:.7rem 0}summary{cursor:pointer;min-height:44px;font-weight:650;padding:.75rem 0}
      textarea{display:block;width:100%;max-width:100%;min-height:150px;resize:vertical;border-radius:8px;padding:13px;border:1px solid #708e84;background:white;font-size:max(16px,1em);line-height:1.55}
      .line{display:flex;gap:9px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:1rem 0 .5rem}.line label{font-weight:680}
      output{font-size:.92em}footer{margin-top:1.7rem;padding-top:.8rem;border-top:1px solid var(--hair)}
      table{border-collapse:collapse;table-layout:fixed;width:100%;text-align:right;font-size:clamp(.8rem,2.4vw,.99rem);font-variant-numeric:tabular-nums;margin:1em 0}
      th,td{border-bottom:1px solid #b5c3b4;padding:8px 3px}th:first-child{text-align:left}thead th{color:#133e34;vertical-align:bottom}
      #light{width:min(1000px,98vw);background:#142522;color:white}#pan{display:grid;align-items:center;height:calc(100% - 65px);overflow:auto;overscroll-behavior:contain}#pan img{display:block;width:100%;height:100%;object-fit:contain;margin:auto}
      @media(max-width:540px){dialog{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0}.pair{gap:6px}.pair img{height:clamp(142px,43vw,222px)}.pair figcaption{font-size:.8em}header{padding:7px 10px}.thumbs button{flex-basis:68px}button{padding:.44rem .6rem}#pan{height:calc(100% - 66px)}}
    </style>
    <dialog id="desk" aria-labelledby="question"><header><b></b><button autofocus type="button" id="close">Pechar ×</button></header><main></main></dialog>
    <dialog id="light" aria-label="Detalle da obra"><header><button aria-label="Reducir" id="minus">−</button><button id="fit">Axustar</button><button id="plus" aria-label="Ampliar">+</button><button id="back">Volver</button></header><div id="pan" tabindex="0"><img alt=""></div></dialog>`;
    const box=q('#desk'),main=q('main'),light=q('#light'),pan=q('#pan'),img=q('#pan img');
    let z=1,selected=0;
    function fit(m){
      const x=(pan.scrollLeft+pan.clientWidth/2)/Math.max(1,pan.scrollWidth);
      const y=(pan.scrollTop+pan.clientHeight/2)/Math.max(1,pan.scrollHeight);
      z=Math.max(1,Math.min(5,m));const w=pan.clientWidth,h=pan.clientHeight;
      const scale=z*Math.min(w/Math.max(1,img.naturalWidth),h/Math.max(1,img.naturalHeight));
      img.style.width=Math.round(img.naturalWidth*scale)+'px';img.style.height=Math.round(img.naturalHeight*scale)+'px';
      pan.scrollTo(x*pan.scrollWidth-w/2,y*pan.scrollHeight-h/2);q('#minus').disabled=z<=1;q('#plus').disabled=z>=5;
    }
    q('#close').onclick=()=>box.close();q('#back').onclick=()=>light.close();
    q('#minus').onclick=()=>fit(z-.75);q('#plus').onclick=()=>fit(z+.75);q('#fit').onclick=()=>fit(1);
    light.onclose=()=>{img.removeAttribute('src');img.removeAttribute('style')};
    window.addEventListener('resize',()=>{if(light.open)fit(z)});
    const caption=id=>esc(art.name(id));
    const plate=id=>'<figure><button data-zoom="'+esc(id)+'" aria-label="Ampliar '+caption(id)+'"><img alt="'+caption(id)+'" src="'+esc(art.img(id))+'"></button><figcaption><b>'+caption(id)+'</b>'+art.credit(id)+'</figcaption></figure>';
    const tab=s=>{
      const rows=s.trim().split(/\n+/).map(line=>line.split('|').map(v=>v.trim()));
      if(rows[0].length===1)return para(s);
      return '<table aria-label="Datos da fonte"><thead><tr>'+rows[0].map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr><th scope="row">'+esc(row[0])+'</th>'+row.slice(1).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    };
    function show(i){
      if(!list[i])return;
      selected=i;
      const item=list[i],{kind,title,task,check,url}=item;
      const extension=kind==='extension',article=kind==='article',visual=kind==='visual',compare=kind==='compare',mistake=kind==='error';
      const memory=notes[item.key]??={};
      notes.current=item.key;main.dataset.task328=item.key;
      const label=extension?'Outras obras · Comentario':visual?'Lectura comparada':article?'Artigo divulgativo · 2 puntos':compare?'Comparación en prosa':mistake?'Dous erros conceptuais':'Comentario de fonte';
      q('header b').textContent=label;
      const source=item.excerpt?'<div class="source">'+tab(item.excerpt)+'<div class="ref">'+esc(item.source)+' '+href(url,'Consultar a fonte')+'</div></div>':'';
      const help=extension?para(item.look):article?'<p>'+esc(item.thesis)+'</p><ol>'+item.plan.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':compare?item.axes.map(([point,a,b])=>'<div class="axes"><b>'+esc(point)+'</b>'+para(a)+para(b)+'</div>').join(''):visual?item.ids.map(id=>'<p><b>'+caption(id)+'</b> '+esc(art.hint(id))+'</p>').join(''):para(item.analysis);
      const advice=extension?'Consulta a imaxe na páxina da obra. Para estudar, abre o comentario. Para practicar de memoria, escribe antes de lelo.':article?'Xustifica a elección do tema. Escribe para o público indicado e ponlle título ao artigo. Ata 400 palabras. Ideas e argumentación, 1,5 puntos. Comunicación, 0,5.':compare?'Entrelaza os dous casos en cada parágrafo. Aposta por unha semellanza e unha diferenza explicadas con feitos. A resposta final debe estar redactada en prosa.':mistake?'Identificación, 0,5 puntos. Argumentación, 1,5. Rectificación, 0,5.':visual?'Amplía as dúas láminas. Apoia a resposta nun detalle de cada obra e explica por que a diferenza importa.':item.excerpt.includes('|')?'Le as unidades e cita cifras concretas. Análise dos datos, 1 punto. Explicación histórica, 1,5.':'Delimita o tema, sitúao no seu contexto e explica o proceso con probas. Tema, 0,5 puntos. Contexto, 0,5. Comentario, 1,5.';
      const modelText=article?'<h3>'+esc(item.model.split('\n')[0])+'</h3>'+para(item.model.split('\n').slice(1).join('\n')):para(item.model);
      main.className=visual?'visual':'';
      main.innerHTML=(list.length>1?'<select aria-label="Escoller práctica">'+list.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+(j+1)+' · '+esc(v.title)+'</option>').join('')+'</select>':'')+
        '<small>'+(article?'Tema '+item.n+' · PAU 2027':(visual||extension)?'Historia da Arte':compare?'Temas da aula · '+item.ids.join(' e '):'Tema '+item.n+' · Historia de España')+'</small><h2 id="question">'+esc(title)+'</h2>'+
        (extension?'<div class="source"><h3>'+esc(item.author)+'</h3>'+para(item.date+' · '+item.tech)+para(item.site)+href(item.url,'Ver a obra e a referencia')+'</div>':'')+
        (visual?'<div class="pair">'+item.ids.map(plate).join('')+'</div>':'')+
        '<div class="text">'+(!mistake?source:'')+'<div class="task">'+para(task)+'</div><p class="ref">'+esc(advice)+'</p>'+
        (article?'<details><summary>Repasar as obras da sala</summary><div class="thumbs">'+art.ids.map(id=>'<button data-zoom="'+esc(id)+'"><img alt="" src="'+esc(art.img(id))+'"><span>'+caption(id)+'</span></button>').join('')+'</div></details>':'')+
        '<details class="help"><summary>'+(compare?'Preparar os eixes da comparación':article?'Planificar o artigo':visual?'Onde mirar':'Unha pista de lectura')+'</summary>'+help+'</details>'+
        (extension?'<details class="reading"><summary>Ler o comentario da obra</summary>'+modelText+'</details>':'')+
        '<div class="line"><label for="response">A túa resposta</label><output for="response"></output></div><textarea id="response" maxlength="8500" rows="'+(article?10:6)+'" spellcheck="true"></textarea>'+
        '<div class="line"><button class="strong" id="review">Revisar a resposta</button><button id="paper">Respondín en papel</button></div><div class="sub" role="status"></div>'+
        '<div class="review" tabindex="-1" '+(memory.seen?'':'hidden')+'><h3>Revisión persoal</h3>'+check.map((line,j)=>'<label><input type="checkbox" data-criterion="'+j+'" '+(memory.checks?.[j]?'checked':'')+'><span>'+esc(line)+'</span></label>').join('')+'<p class="feedback" aria-live="polite"></p>'+
        (mistake?'<h3>Contrasta coa fonte</h3>'+source:'')+(extension?'<button id="reread">Volver ao comentario</button>':'<details><summary>Comparar cunha resposta razoada</summary>'+modelText+'</details>')+
        (article||compare?href(url,'Ampliar a lectura'):'')+'</div>'+
        (list.length>1?'<footer class="line"><button id="prev" '+(i===0?'disabled':'')+'>← Anterior</button><span>'+(i+1)+' / '+list.length+'</span><button id="next" '+(i===list.length-1?'disabled':'')+'>Seguinte →</button></footer>':'')+'</div>';
      box.scrollTop=0;
      const field=q('textarea'),review=q('.review');
      field.value=memory.draft||'';
      function count(){const n=words(field.value);q('output').textContent=n+(article?' / 400':'')+(n===1&&!article?' palabra':' palabras');q('.sub').textContent=article&&n>400?'Revisa o límite. Sobran '+(n-400)+(n===401?' palabra.':' palabras.') : '';}
      function reflect(){const j=check.findIndex((s,j)=>!memory.checks?.[j]);q('.feedback').textContent=j===-1?'Revisaches os tres criterios. Rele a resposta e comproba se a conclusión se sostén nas probas.':'Por revisar · '+check[j];}
      count();reflect();
      field.oninput=()=>{memory.draft=field.value;memory.checks=[];root.querySelectorAll('[data-criterion]').forEach(c=>c.checked=false);reflect();count();changed()};
      if(extension)q('#reread').onclick=()=>{const el=q('.reading');el.open=true;el.scrollIntoView({block:'center'});el.querySelector('summary').focus({preventScroll:true})};
      if(extension)q('.reading').ontoggle=e=>{if(e.target.open){memory.read=true;changed()}};
      q('.help').ontoggle=e=>{if(e.target.open){memory.help=true;changed()}};
      function reveal(paper){
        if(!paper&&!field.value.trim()){field.focus();q('.sub').textContent='Escribe unha resposta ou indica que traballaches en papel.';return}
        memory.seen=true;memory.paper=paper;review.hidden=false;changed();review.focus({preventScroll:true});review.scrollIntoView({block:'center'});
      }
      q('#review').onclick=()=>reveal(false);q('#paper').onclick=()=>reveal(true);
      root.querySelectorAll('[data-criterion]').forEach(c=>c.onchange=()=>{(memory.checks??=[])[+c.dataset.criterion]=c.checked;reflect();changed()});
      if(list.length>1){q('select').onchange=e=>show(+e.target.value);q('#prev').onclick=()=>show(selected-1);q('#next').onclick=()=>show(selected+1)}
      changed();
    }
    main.onclick=e=>{
      const b=e.target.closest('[data-zoom]');if(!b)return;
      const k=b.dataset.zoom;light.showModal();img.alt=art.name(k);img.onload=()=>fit(1);img.src=art.img(k);
    };
    return key=>{
      const start=list.findIndex(v=>v.key===(key||notes.current));
      if(!box.open)box.showModal();
      show(Math.max(0,start));q('#close').focus({preventScroll:true});
    };
  }

  function openEdition(records, lab, createDesk) {
    const works=[...(D.works||[]),D.work,...(D.exam?.pieces||[])];
    for(const w of works){
      if(!w||!Object.hasOwn(records,w.id))continue;
      const r=records[w.id];
      for(const field of ['context','form','sense']){
        if(typeof r[field]==='string' && r[field].trim()) w[field]=r[field];
      }
    }
    const style=document.createElement('style');
    style.textContent=`
      .start328{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0}
      .start328 button,.est327 .train328{background:#154e43;border:1px solid #154e43;color:#fffdf6;font:650 1rem/1.35 system-ui;min-height:44px;padding:10px 14px;border-radius:8px;cursor:pointer}
      .start328 button+button{background:#fffaf0;color:#154e43}
      .est327 .train328{display:block;width:100%;margin:12px 0}
      .est327{margin:1rem 0 1.4rem;min-width:0;max-width:100%;overflow-wrap:anywhere}
      .est327 figure{max-width:100%;min-width:0;margin:0;padding:0}
      .est327 svg{width:100%;height:auto;max-width:100%;display:block}
      .est327 .st326-concept{background:#fffcf5;padding:clamp(10px,2vw,20px);border:1px solid #d5d9d2;border-radius:12px;color:#153a3e}
      .est327 figcaption{font:600 1.1em/1.35 Georgia,serif;color:#153a3e;margin:0 0 .45rem}
      .est327 summary{cursor:pointer;min-height:44px;padding:.7rem 0;line-height:1.4;font-weight:650}
      .est327 details{padding:.35rem .7rem;border:1px solid #c7d7d0;border-radius:10px;background:#fffdf8;color:#153e37}
      .est327 select{display:block;width:100%;min-width:0;max-width:100%;font-size:16px;min-height:44px;background:white;color:#163f35;border:1px solid #90aba1;border-radius:8px;margin:.45rem 0;padding:7px}
      .est327 .pair327{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:.8rem 0}
      .est327 .pair327 button{display:block;padding:0;width:100%;background:#172a2b;border:0;overflow:hidden;border-radius:6px;cursor:zoom-in}
      .est327 .pair327 img{display:block;width:100%;height:clamp(120px,24vw,260px);object-fit:contain;max-width:100%}
      .est327 .pair327 figcaption{margin:.5rem 0;font:600 .94em/1.35 system-ui}
      .est327 .by{display:block;font-size:.81em}
      .est327 .pair327 a,.est327 a{color:#145346;text-decoration:underline;text-underline-offset:.2em}
      .est327 :is(summary,button,select):focus-visible{outline:3px solid #cd812a;outline-offset:3px}
      @media(prefers-reduced-motion:no-preference){.est327 details[open]>.pair327{animation:estAppear .24s ease-out}@keyframes estAppear{from{opacity:0;transform:translateY(4px)}}}`;
    document.head.append(style);

    function displayPair(d){
      const id=d.dataset.pair327;
      const map=G.names||{};
      const keys=Object.keys(map).filter(k=>/^[acm]\d\d$/.test(k)&&k!==id&&thumb(k)).sort((a,b)=>map[a][0].localeCompare(map[b][0],'gl'));
      if(!keys.length)return;
      const label=k=>map[k]?.filter(Boolean).join(' · ')||k;
      const panel=k=>'<figure><button type="button" data-cmd="example" data-id="'+k+'" aria-label="Ampliar '+esc(label(k))+'"><img src="'+esc(thumb(k))+'" alt="'+esc(label(k))+'"></button><figcaption>'+esc(label(k))+'</figcaption>'+srcNote(k)+'</figure>';
      const node=d.querySelector('[data-mount327]');
      if(node.childElementCount)return;
      node.innerHTML='<label>Escolle a segunda obra<select>'+keys.map(k=>'<option value="'+k+'">'+esc(label(k))+'</option>').join('')+'</select></label><div class="pair327"></div><p>Toca unha imaxe para ampliala. Sinala en cada obra un recurso formal e explica como cambia o seu efecto ao variar a función ou o contexto.</p>';
      const select=node.querySelector('select');
      select.value=keys.includes(records[id]?.pair)?records[id].pair:keys[0];
      const draw=()=>{node.querySelector('.pair327').innerHTML=panel(id)+panel(select.value)};
      select.addEventListener('change',draw);
      select.addEventListener('keydown',e=>e.stopPropagation());draw();
    }
    document.addEventListener('toggle',event=>{
      const d=event.target;
      if(d.open&&d.dataset?.pair327)displayPair(d);
    },true);


    const practice=lab?.tasks||[];
    const duos=practice.filter(t=>t.kind==='visual');
    const articleTask=practice.find(t=>t.kind==='article');
    const matches=new Map(duos.flatMap(t=>t.ids.map(id=>[id,t])));
    if(practice.length)queueMicrotask(()=>{
      const view={ids:(D.works||[]).map(w=>w.id),name:id=>G.names[id].filter(Boolean).join(' · '),
        img:thumb,credit:srcNote,hint:id=>lab.hints?.[id]||''};
      const open=createDesk(practice,S,()=>persist(),view);
      const extras=lab?.extras||[];
      const expand=extras.length?createDesk(extras,S,()=>persist(),view):null;
      const lead=document.querySelector('#sec0 h1');
      if(lead){
        const actions=document.createElement('div');actions.className='start328';
        const add=(name,key)=>{
          const b=document.createElement('button');b.type='button';b.textContent=name;
          b.onclick=()=>open(key);actions.append(b);
        };
        if(articleTask)add('Escribir un artigo · PAU',articleTask.key);
        if(duos.length)add(D.type==='atlas'?'Practicar · '+duos.length+' comparacións':'Comparar láminas',S.practice328?.current?.startsWith('pair-')?S.practice328.current:duos[0].key);
        if(expand){
          const b=document.createElement('button');b.type='button';
          b.textContent=extras.length===1?'Outra obra · '+extras[0].title:'Outras obras · '+extras.length+' comentarios';
          b.onclick=()=>expand();actions.append(b);
        }
        (lead.nextElementSibling?.classList.contains('foliohead')?lead.nextElementSibling:lead).after(actions);
      }
      document.addEventListener('click',ev=>{
        const trigger=ev.target.closest?.('[data-train328]');
        if(trigger)open(trigger.dataset.train328);
      });
    });

    return (w,stage)=>{
      const r=records[w.id];
      if(!r)return '';
      if(stage==='diagram'){
        return r.diagram?'<div class="est327">'+r.diagram+'</div>':'';
      }
      const source=/^https:\/\//.test(r.url)?'<p>'+link(r.url,'Consultar a referencia da obra')+'</p>':'';
      const duo=matches.get(w.id);
      const action=duo?'<button type="button" class="train328" data-train328="'+esc(duo.key)+'">Comparar · '+esc(duo.title)+'</button>':'';
      return '<div class="est327">'+cap('Relación histórico-artística')+para(r.compare)+source+action+
        '<details data-pair327="'+esc(w.id)+'"><summary>Comparación libre · Escolle outra lámina</summary><div data-mount327></div></details></div>';
    };
  }

  function historyLab(data,createDesk) {
    const anchor=document.getElementById('quick');
    if(!anchor||document.getElementById('estudo327'))return;
    const host=document.createElement('div');host.id='estudo327';
    anchor.before(host);
    const root=host.attachShadow({mode:'open'});
    const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    const para=x=>x.split(/\n+/).map(v=>'<p>'+esc(v)+'</p>').join('');
    const ref=/^https:\/\//.test(data.url)?'<a href="'+esc(data.url)+'" target="_blank" rel="noopener noreferrer">Abrir a referencia ↗</a>':'';
    const blocks=[
      ['Séculos XV–XVIII',[1,2,3,4,5,6,7,8,9,10]],
      ['Crise do Antigo Réxime',[11,12,13]],
      ['Estado liberal e Sexenio',[14,15,16,25,26,27,28]],
      ['Restauración e nacionalismos',[17,18,27]],
      ['Crise da Restauración',[19,20]],
      ['Segunda República e Guerra Civil',[21,29,22]],
      ['Ditadura franquista',[23,30,24]],
      ['Transición e democracia',[32,33,34]],
      ['Dereitos das mulleres',[10,28,31]]
    ];
    const H=window.Hist;
    const lab=data.lab328;
    const memory=H?.state?(H.state.workshop328??={}):{};
    const openDesk=lab?.tasks?.length?createDesk(lab.tasks,H?.state||memory,()=>H?.save(),null):null;
    const topics=lab?.titles||[];
    const inSchool=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,25,26,17,18,27,28,19,20,21,29,22,23,24,30,32,31,33,34];
    const other=inSchool.indexOf(data.n)+1;
    // Las antologías están organizadas según el índice del centro.
    const notebook=other<=10?'url/70023':other<=13?'page/92986':other<=16?'page/95698':other<=18?'url/72325':other<=22?'page/98014':other<=24?'url/37028':other<=27?'url/37887':other<=30?'url/38358':'url/38761';
    const [format,which]=notebook.split('/');
    const collection='https://centros.edu.xunta.gal/iesguia/aulavirtual/mod/'+format+'/view.php?id='+which;
    const taskName=data.n<=10?'Localizar dous erros':data.n>=25&&data.n<=31?'Comentar unha táboa':'Comentar un texto';
    root.innerHTML=`<style>
      :host{display:block;min-width:0;font:1rem/1.6 system-ui;color:#183e39;--leaf:#144735;--copper:#91502f;--cream:#fffdf7}
      [hidden]{display:none!important}*{box-sizing:border-box}button,textarea{font:inherit;color:inherit}button,summary{cursor:pointer;min-height:44px;font-weight:650}
      button{border:1px solid #90ada1;background:#fffefa;padding:.5rem .85rem;border-radius:9px}
      a{color:var(--leaf);font-weight:680;text-underline-offset:.23em}
      button:hover,summary:hover{filter:brightness(.93)}:focus-visible{outline:3px solid #d88331;outline-offset:2px}
      #open{margin:12px 0;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;text-align:left;width:100%;gap:14px;padding:15px clamp(13px,3vw,26px);background:var(--leaf);color:white;border:0;border-radius:14px}
      .actions{display:flex;flex-wrap:wrap;gap:6px;margin:-3px 0 15px}
      .actions button{flex:1 1 11rem;background:#edf2eb;font-size:1em}
      .topic{display:block;padding:.42rem 0}.here{font-weight:750;text-decoration:underline;text-underline-offset:.2em}
      #open svg{width:40px;height:40px;color:#ebce94}#open b{font:600 clamp(18px,2.4vw,25px)/1.22 Georgia,serif}#open small{display:block;color:#f7ecd5;font-weight:450;margin-top:3px}#open i{font:normal 1.5rem Georgia}
      dialog{color:#193931;background:var(--cream);padding:0;width:min(760px,96vw);height:min(880px,94dvh);max-height:94dvh;max-width:96vw;overscroll-behavior:contain;border:0;border-radius:17px;margin:auto;overflow:auto;overflow-wrap:anywhere}
      dialog::backdrop{background:#0b241dcc}header{position:sticky;top:0;z-index:2;background:#f4efe3;padding:11px 16px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid #dcd7ca}
      header b,section>small{font:700 .79rem/1.4 system-ui;letter-spacing:.08em;text-transform:uppercase;color:var(--copper)}
      main{padding:clamp(15px,4vw,36px)}h2,h3{font:600 1.45em/1.24 Georgia,serif;margin:.45em 0}h2{font-size:clamp(1.45em,4vw,2.05em)}
      p{margin:.7rem 0}section{margin:1.6rem 0}details{border-block-start:1px solid #d7dcd1;padding-block:4px}summary{padding-block:.65rem}
      nav{display:flex;flex-wrap:wrap;gap:6px;margin:.9rem 0}nav button{font-size:.94rem}nav button[aria-pressed=true]{color:white;background:var(--leaf)}
      ol,ul{padding:0;margin:.8rem 0;list-style:none}li{padding:.7rem .75rem;margin:.5rem 0;border-left:3px solid #c4944f;background:#f4f1e7}
      li b{display:block;color:var(--copper)}textarea{width:100%;min-height:9em;border-radius:10px;border:1px solid #829c8c;padding:12px;resize:vertical;background:#fff;font-size:max(1em,16px)}
      .note{border-radius:8px;background:#faeddd;padding:12px 16px;margin:1.2rem 0}.note p{margin:.3rem 0}output{font-size:.9em}small{line-height:1.4}
      @media(max-width:400px){#open svg{display:none}#open{grid-template-columns:minmax(0,1fr) auto}nav button{flex:1;padding:.35rem}}
      @media(prefers-reduced-motion:no-preference){dialog[open],section:not([hidden]){animation:show .23s ease-out}@keyframes show{from{opacity:0;transform:translateY(5px)}}}
    </style>
    <button id="open" aria-haspopup="dialog"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 13L22 4l18 9v3H4ZM6 35h32v4H6zM9 19v13m8-13v13m10-13v13m8-13v13M2 40h40"/><circle cx="22" cy="11" r="2"/></svg><span><b>Obradoiro de fontes</b><small>Cronoloxía, documento e resposta razoada</small></span><i>↗</i></button>
    ${openDesk?'<div class="actions"><button id="document">'+taskName+'</button>'+(lab.tasks.length>1?'<button id="compare">Comparar en prosa</button>':'')+'</div>':''}
    <dialog aria-labelledby="question"><header><b>Tema ${data.n} · Práctica PAU</b><button id="close" autofocus>Pechar ×</button></header>
    <main><h2 id="question">${esc(data.question)}</h2>
    <nav aria-label="Práctica guiada">${['Situar','Interpretar','Redactar','Relacionar'].map((v,i)=>'<button aria-pressed="'+(i===0)+'" aria-controls="step'+i+'">'+v+'</button>').join('')}</nav>
    <section id="step0"><small>01 · Catro fitos</small><h3>Que cambiou entre un feito e o seguinte?</h3>
    <ol>${data.timeline.map(([date,event])=>'<li><b>'+esc(date)+'</b><span>'+esc(event)+'</span></li>').join('')}</ol>
    <button id="practice">Practicar sen as datas</button></section>
    <section id="step1" hidden><small>02 · Lectura crítica</small><h3>${esc(data.source)}</h3>${ref}
    <p>Identifica o tema que permite estudar esta fonte. Selecciona unha expresión ou un dato e explica que revela sobre o proceso histórico. Que cuestión quedaría sen probar?</p>
    <details><summary>Contrastar a miña lectura</summary>${para(data.read)}</details>
    <details><summary>Como responder na PAU</summary>
    <p>Se traballas cun texto, identifica o tema e sitúao no seu contexto. A rúbrica da CiUG non pide clasificar o documento. Menciona a autoría ou a data cando axuden a explicar o contido. Nun gráfico, comeza por ler a unidade, a escala e o intervalo temporal.</p>
    <p>Formula a idea central e apóiaa en dúas evidencias distintas. Relaciona cada unha cunha causa ou consecuencia concreta. Unha lei amosa que se regulou. Para determinar se chegou a aplicarse, busca outra fonte, por exemplo un expediente ou unha serie estatística.</p>
    <p>Pecha explicando a utilidade e os límites da fonte. Nun cartel analiza tamén o encadre e a emoción que pretende provocar. Nun mapa le a lenda e compara as distribucións antes de propoñer causas.</p></details></section>
    <section id="step2" hidden><small>03 · Argumentación</small><h3>Defende a túa resposta</h3>
    <label for="draft">Responde á pregunta inicial. Relaciona as causas cos feitos e explica o alcance dos cambios.</label>
    <textarea id="draft" placeholder="Borrador persoal"></textarea><output for="draft">0 palabras</output> · <small>${H&&window.TribecaResourceState?'O borrador forma parte do progreso do tema.':'Borrador desta sesión.'}</small>
    <details><summary>Ler unha resposta modelo</summary>${para(data.answer)}</details>
    <aside class="note"><b>Evita esta confusión</b>${para(data.trap)}</aside></section>
    <section id="step3" hidden><small>04 · Conexións entre temas</small><h3>Onde encaixa este proceso?</h3>
    <p>A aula segue a numeración da CiUG. O tema ${data.n} corresponde ao tema ${other} do índice do IES A Guía. Busca sempre polo título cando cambies de material.</p>
    <p><a href="${collection}" target="_blank" rel="noopener noreferrer">${other<=10?'Textos para corrixir':'Documentos do bloque'} · IES A Guía ↗</a></p>
    <p>${other<=10?'Escribe por separado a frase que cómpre revisar, o feito que a contradí e a rectificación.':'Escolle un documento relacionado co tema. Que dato engade á fonte do obradoiro? Anota unha conclusión que poidas defender cos dous e outra que esixiría máis probas.'}</p>
    <ul>${blocks.map(([name,ids])=>'<li><b>'+name+'</b>'+ids.map(i=>'<span class="topic '+(i===data.n?'here':'')+'">'+i+' · '+esc(topics[i-1]||'Tema '+i)+'</span>').join('')+'</li>').join('')}</ul>
    <details><summary>Un exemplo de comparación</summary><p>Os moderados e os progresistas defendían unha monarquía constitucional. Os primeiros reservaban máis iniciativa á Coroa, mentres os segundos defendían a soberanía nacional e maior autonomía municipal. A diferenza axuda a explicar quen controlaba as decisións locais. Compara os dous casos dentro de cada parágrafo e escolle feitos que sosteñan a túa explicación.</p></details>
    <p><a href="https://centros.edu.xunta.gal/iesguia/aulavirtual/course/view.php?id=37" target="_blank" rel="noopener noreferrer">Índice do IES A Guía ↗</a></p>
    <p><a href="https://ciug.gal/pau/historiaespana"  target="_blank" rel="noopener noreferrer">Modelo e orientacións da CIUG ↗</a></p></section>
    </main></dialog>`;
    const q=s=>root.querySelector(s),box=q('dialog');
    if(openDesk){
      q('#document').onclick=()=>openDesk(lab.tasks[0].key);
      if(q('#compare'))q('#compare').onclick=()=>openDesk(lab.tasks[1].key);
    }
    q('#open').onclick=()=>box.showModal();
    q('#close').onclick=()=>box.close();
    const draft=q('#draft');draft.maxLength=8500;draft.value=memory.text||'';
    const count=()=>{const n=(draft.value.match(/\S+/g)||[]).length;q('output').textContent=n+(n===1?' palabra':' palabras')};
    count();draft.oninput=()=>{memory.text=draft.value;count();H?.save()};
    q('#practice').onclick=e=>{
      const hide=!q('ol b').hidden;
      root.querySelectorAll('ol b').forEach(el=>el.hidden=hide);
      e.currentTarget.textContent=hide?'Comprobar as datas':'Practicar sen as datas';
    };
    root.querySelectorAll('nav button').forEach(button=>button.onclick=()=>{
      root.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',el===button));
      root.querySelectorAll('section').forEach(el=>el.hidden=el.id!==button.getAttribute('aria-controls'));
      box.scrollTop=0;memory.step=button.getAttribute('aria-controls');H?.save();
    });
    if(/^step[1-3]$/.test(memory.step||''))q('[aria-controls="'+memory.step+'"]')?.click();
  }

  // Caderno privado. No inclúe datos de aula, publicacións nin respostas do alumnado.
  function philosophyBook(d){
    'use strict';
    const $=s=>document.querySelector(s), api=window.TribecaResourceState;
    const escape=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    const lines=v=>v?String(v).split(/\n+/).map(s=>'<p>'+escape(s)+'</p>').join(''):'';
    const links=l=>(l||[]).map(([text,url])=>/^https:\/\//.test(url)?'<a rel="noopener noreferrer" target="_blank" href="'+escape(url)+'">'+escape(text)+' ↗</a>':'').join('');
    const fresh=()=>({at:0,answers:{},choices:{},review:{},marks:{},hist:{},hand:{},seen:{},submitted:false});
    const saved=api?.load(),state=saved?.v===1?saved:{v:1,run:fresh(),prior:[]};
    let r=state.run;
    const pages=d.pages, count=pages.length;
    const branch=(p,i)=>p.options?p.options[r.choices[i]||0]:p;
    const key=(i)=>i+'_'+(r.choices[i]||0);
    const tasks=pages.map((p,i)=>p.options||p.ask||p.bank?i:-1).filter(i=>i>=0);
    const done=i=>{
      const k=key(i),p=branch(pages[i],i);
      if(p.bank)return p.bank.every((_,j)=>r.review[k+'b'+j]);
      return !!r.review[k];
    };
    const attempted=i=>{
      const k=key(i),p=branch(pages[i],i);
      if(p.bank)return p.bank.every((_,j)=>r.answers[k+'b'+j]);
      return !!(r.answers[k]?.trim()||r.hand[k]);
    };
    function persist(){
      const n=tasks.filter(i=>d.exam?r.submitted&&attempted(i):done(i)).length;
      const percent=tasks.length?Math.round(n*100/tasks.length):0;
      $('#meter').value=d.exam&&tasks.length?Math.round(tasks.filter(attempted).length*100/tasks.length):percent;
      $('#progress').textContent=(d.exam?tasks.filter(attempted).length:n)+' de '+tasks.length+(d.exam?' respondidas':' revisadas');
      state.studyBook329=true;
      state.exam=!!d.exam;
      if(d.exam)state.examDraft={answered:tasks.filter(attempted).length,total:tasks.length};
      state.submitted=tasks.length>0&&n===tasks.length;
      api?.save(state,percent);
    }
    const checks=(p,k)=>'<ul class="checks">'+(p.check||[]).map((text,j)=>'<li><label><input type="checkbox" data-mark="'+k+'c'+j+'" '+(r.marks[k+'c'+j]?'checked':'')+'>'+escape(text)+'</label></li>').join('')+'</ul>';
    const feedback=(p,k)=>'<section class="review"><h3>Unha resposta posible</h3>'+lines(p.model)+checks(p,k)+
      (p.rubric?'<h3>Criterios de revisión</h3>'+lines(p.rubric):'')+
      '<small>A redacción require valoración persoal ou docente. Contrasta o razoamento, aínda que empregases outras palabras.</small></section>';
    function bank(p,k){
      return '<div class="bank">'+p.bank.map(([clue,answer,why],j)=>{
        const id=k+'b'+j, show=r.review[id]||r.submitted, correct=r.answers[id]===answer;
        return '<section><label for="q'+j+'">'+escape(clue)+'</label><select data-bank="'+id+'" id="q'+j+'" '+(r.submitted?'disabled':'')+'><option value="">Escolle…</option>'+p.items.map(v=>'<option '+(v===r.answers[id]?'selected':'')+'>'+escape(v)+'</option>').join('')+'</select>'+
          (!r.submitted?'<button data-judge="'+j+'">Comprobar</button>':'')+
          (show?'<p role="status" class="'+(correct?'right':'retry')+'"><b>'+(correct?'Correcto':'Revisa a relación')+' · '+escape(answer)+'</b> '+escape(why)+'</p>':'')+'</section>';
      }).join('')+'</div>';
    }
    function choose(page){
      return '<div class="choose" aria-label="Opcións">'+page.options.map((o,j)=>'<button '+(r.submitted?'disabled':'')+' data-option="'+j+'" aria-pressed="'+(j===(r.choices[r.at]||0))+'">'+escape(o.name)+'</button>').join('')+'</div>';
    }
    function content(p,i=r.at){
      const k=key(i),review=!!r.review[k]||r.submitted;
      let html=lines(p.body);
      if(p.aside)html+='<aside><b>'+escape(p.label||'Un exemplo')+'</b>'+lines(p.aside)+'</aside>';
      if(p.flow)html+='<figure><figcaption>'+escape(p.flow[0])+'</figcaption><ol class="flow">'+p.flow.slice(1).map(([v,w])=>'<li><b>'+escape(v)+'</b><span>'+escape(w)+'</span></li>').join('')+'</ol></figure>';
      if(p.steps)html+='<ol class="steps">'+p.steps.map(([title,text])=>'<li><b>'+escape(title)+'</b> '+escape(text)+'</li>').join('')+'</ol>';
      if(p.terms)html+='<dl>'+p.terms.map(([term,text])=>'<dt>'+escape(term)+'</dt><dd>'+escape(text)+'</dd>').join('')+'</dl>';
      if(p.links)html+='<div class="links">'+links(p.links)+'</div>';
      if(p.bank)return html+bank(p,k);
      if(!p.ask)return html;
      html+='<div class="work"><label for="writing">'+escape(p.ask)+'</label>'+
        '<textarea id="writing" rows="'+(d.exam?9:5)+'" '+(r.submitted?'readonly':'')+' placeholder="Escribe aquí a túa resposta…">'+escape(r.answers[k])+'</textarea>'+
        '<div class="row"><small id="words"></small>'+
        (!r.submitted?'<label class="paper"><input id="paper" type="checkbox" '+(r.hand[k]?'checked':'')+'>Respondín en papel</label>':'')+'</div>'+
        (!r.submitted?'<button class="primary" id="compare">Contrastar a resposta</button> '+(d.exam?'':'<button id="sample">'+(review||r.seen[k]?'Pechar modelo':'Estudar o modelo')+'</button>'):'')+
        '<div role="status" id="warn"></div></div>';
      if(review||r.seen[k])html+=feedback(p,k);
      if(!d.exam&&review)html+='<button id="again">Practicar outra vez</button>';
      if(r.hist[k]?.length)html+='<details><summary>Intentos anteriores</summary>'+r.hist[k].map((s,i)=>'<h3>Intento '+(i+1)+'</h3>'+lines(s)).join('')+'</details>';
      return html;
    }
    function words(){
      const s=$('#writing')?.value?.trim()||'';
      if($('#words'))$('#words').textContent=(s?s.split(/\s+/).length:0)+(s&&!/\s/.test(s)?' palabra':' palabras');
    }
    function show(move=false){
      const i=r.at,page=pages[i],p=page&&branch(page,i),k=key(i);
      if(!page){
        const open=tasks.filter(i=>d.exam?!attempted(i):!done(i));
        const retry=tasks.filter(i=>{const p=branch(pages[i],i);return p.bank?.some((v,j)=>r.answers[key(i)+'b'+j]!==v[1])});
        $('#main').innerHTML='<h1 tabindex="-1">'+(d.exam?r.submitted?'Revisión da proba':'Antes de rematar':'Balance da práctica')+'</h1>'+
          '<p>'+String(tasks.length-open.length)+' de '+tasks.length+(d.exam?' apartados respondidos.':' apartados revisados.')+'</p>'+
          (open.length?'<h3>'+ (d.exam?'Podes volver ás tarefas sen resposta':'Pendentes de revisión')+'</h3>'+open.map(j=>jump(j)).join(''):'')+
          (d.exam&&!r.submitted?'<p>Ao rematar poderás consultar as solucións e os criterios de corrección. Unha vez pechado o intento, a redacción quedará só para lectura.</p>'+(open.length?'<p>Podes contrastar cada resposta por separado. Completa o resto na pantalla ou en papel para pechar o intento.</p>':'<button class="primary" id="submit">Rematar e revisar</button>'):
          (retry.length?'<h3>Conceptos que cómpre revisar</h3>'+retry.map(j=>jump(j)).join(''):'')+
          lines(d.next)+ (d.exam?'<button id="start">Revisar dende o inicio</button> <button id="reset">Novo intento</button>':''))+
          (state.prior.length?'<details><summary>Intentos anteriores</summary>'+state.prior.map(s=>'<h3>'+escape(s[0])+'</h3>'+lines(s[1])).join('')+'</details>':'');
      }else{
        $('#main').innerHTML='<div class="overline">'+escape(d.title)+'</div><h1 tabindex="-1">'+escape(page.heading)+'</h1>'+
            (page.options?choose(page):'')+content(p);
      }
      words();
      $('#where').textContent=i<count?(i+1)+' / '+count:'Fin';
      $('#prev').disabled=i===0;$('#next').hidden=i>=count;
      $('#next').textContent=i===count-1?'Balance →':'Seguinte →';
      $('#index').innerHTML=pages.map((_,j)=>jump(j)).join('')+jump(count);
      if(move){window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
      persist();
    }
    function jump(i){
      return '<button class="jump" data-go="'+i+'" '+(i===r.at?'aria-current="page"':'')+'>'+escape(pages[i]?.heading||'Balance')+(i<count&&(d.exam?attempted(i):done(i))?' ✓':'')+'</button>';
    }
    // O tema mantén as mesmas claves de resposta e revisión da edición por páxinas.
    function reading(){
      const main=$('#main'), menu=$('#menu'), index=$('#index');
      document.body.classList.add('reading331');
      $('footer').remove();
      try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(_){}
      const title=String(d.title).replace(/\s*·\s*Secuencia didáctica\s*$/i,'');
      const heading=(n)=>n===count?'Balance da práctica':pages[n].heading;
      main.innerHTML='<h1>'+escape(title)+'</h1>'+pages.map((p,i)=>
        '<section class="chapter" data-chapter="'+i+'" aria-labelledby="heading-'+i+'"><h2 tabindex="-1" id="heading-'+i+'">'+escape(p.heading)+'</h2><div class="pagebody"></div></section>').join('')+
        '<section class="chapter" data-chapter="'+count+'" aria-labelledby="heading-'+count+'"><h2 id="heading-'+count+'" tabindex="-1">'+heading(count)+'</h2><div id="balance"></div></section>';
      const sections=[...main.querySelectorAll('.chapter')];
      const field=(i,name)=>document.getElementById(name+'-'+i);
      const wordCount=i=>{
        const area=field(i,'writing'),n=area?.value.trim().split(/\s+/).filter(Boolean).length||0;
        if(field(i,'words'))field(i,'words').textContent=n+(n===1?' palabra':' palabras');
      };
      function render(i){
        const body=sections[i].querySelector('.pagebody');
        body.innerHTML=content(pages[i],i);
        body.querySelectorAll('[id]').forEach(x=>{x.dataset.part=x.id;x.id+='-'+i});
        body.querySelectorAll('label[for]').forEach(x=>x.htmlFor+='-'+i);
        const area=field(i,'writing');
        if(area){
          area.setAttribute('aria-describedby','words-'+i+' warn-'+i);
          area.setAttribute('data-progress-key',key(i));
        }
        wordCount(i);
      }
      pages.forEach((_,i)=>render(i));
      index.innerHTML=sections.map((_,j)=>jump(j)).join('');
      const anchors=[...index.querySelectorAll('[data-go]')];
      function cursor(i){
        r.at=i;
        anchors.forEach((el,j)=>{
          if(i===j){if(el.getAttribute('aria-current')!=='location')el.setAttribute('aria-current','location')}
          else el.removeAttribute('aria-current');
        });
      }
      function summary(){
        const missing=tasks.filter(i=>!done(i));
        tasks.forEach(i=>{anchors[i].textContent=heading(i)+(done(i)?' ✓':'')});
        $('#balance').innerHTML='<p>'+String(tasks.length-missing.length)+' de '+tasks.length+' cuestións revisadas.</p>'+
          (missing.length?'<h3>Pendentes de revisión</h3>'+missing.map(i=>jump(i)).join(''):'')+lines(d.next)+
          '<button data-go="0">Volver ao comezo</button>';
      }
      const top=()=>Math.max(0,$('header').getBoundingClientRect().bottom)+10;
      let timer,raf,last='',restoring=true;
      function remember(force=false){
        if(restoring)return;
        const edge=top();
        let pos=0;
        for(let i=1;i<sections.length&&sections[i].getBoundingClientRect().top<=edge+12;i++)pos=i;
        const box=sections[pos].getBoundingClientRect();
        const fraction=scrollY<6?-1:Math.round(Math.max(0,Math.min(1,(edge-box.top)/Math.max(1,box.height)))*10000)/10000;
        const token=pos+':'+fraction;
        if(pos!==r.at)cursor(pos);
        r.location331={section:pos,fraction};
        if(force||last!==token){last=token;persist()}
      }
      function position(i,fraction,focus=false){
        const target=sections[i],box=target.getBoundingClientRect();
        window.scrollTo({top:fraction<0?0:Math.max(0,scrollY+box.top+fraction*box.height-top()),behavior:'instant'});
        cursor(i);
        if(focus)field(i,'heading').focus({preventScroll:true});
      }
      summary();
      document.body.classList.toggle('big',!!state.big);
      $('#zoom').setAttribute('aria-pressed',String(!!state.big));
      const origin=r.location331;
      const start=Math.min(count,Math.max(0,Number.isInteger(origin?.section)?origin.section:(Number.isInteger(r.at)?r.at:0)));
      const ratio=Number.isFinite(origin?.fraction)?Math.min(1,Math.max(-1,origin.fraction)):(start?0:-1);
      cursor(start);
      persist();
      requestAnimationFrame(()=>{
        if(restoring)position(start,ratio);
        restoring=false;
      });
      window.addEventListener('scroll',()=>{
        if(restoring)return;
        if(!raf)raf=requestAnimationFrame(()=>{
          raf=0;let at=0;const edge=top()+12;
          while(at<count&&sections[at+1].getBoundingClientRect().top<=edge)at++;
          if(at!==r.at)cursor(at);
        });
        clearTimeout(timer);timer=setTimeout(remember,190);
      },{passive:true});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
      window.addEventListener('pagehide',()=>remember());
      window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='TRIBECA_RESOURCE_PROGRESS_FLUSH')remember()});
      document.addEventListener('input',e=>{
        if(e.target.dataset.part!=='writing')return;
        const i=+e.target.closest('[data-chapter]').dataset.chapter,k=key(i);
        r.answers[k]=e.target.value;
        if(r.review[k]){
          delete r.review[k];r.seen[k]=false;
          Object.keys(r.marks).filter(x=>x.startsWith(k+'c')).forEach(x=>delete r.marks[x]);
          sections[i].querySelector('.review')?.remove();field(i,'again')?.remove();
          if(field(i,'sample'))field(i,'sample').textContent='Estudar o modelo';
          summary();
        }
        field(i,'warn').textContent='';wordCount(i);remember(true);
      });
      document.addEventListener('change',e=>{
        const el=e.target,block=el.closest('[data-chapter]');if(!block)return;
        const i=+block.dataset.chapter,k=key(i);
        if(el.dataset.part==='paper'){
          r.hand[k]=el.checked;
          if(!attempted(i)&&r.review[k]){delete r.review[k];r.seen[k]=false;render(i);field(i,'paper').focus({preventScroll:true});summary()}
        }else if(el.dataset.mark)r.marks[el.dataset.mark]=el.checked;
        else return;
        remember(true);
      });
      document.addEventListener('click',e=>{
        const b=e.target.closest('button');
        if(!menu.contains(e.target))menu.open=false;
        if(!b)return;
        restoring=false;
        if(b.dataset.go!=null){
          const n=+b.dataset.go;menu.open=false;position(n,n===0&&b.closest('#balance')?-1:0,true);remember(true);return;
        }
        if(b.id==='zoom'){
          remember();const from=r.location331;
          state.big=!state.big;document.body.classList.toggle('big',!!state.big);b.setAttribute('aria-pressed',String(!!state.big));
          position(from.section,from.fraction);remember(true);return;
        }
        const block=b.closest('[data-chapter]');if(!block||!b.dataset.part)return;
        const i=+block.dataset.chapter,k=key(i),part=b.dataset.part;
        if(part==='compare'){
          if(!attempted(i)){field(i,'warn').textContent='Escribe a resposta ou indica que a fixeches en papel.';field(i,'writing').focus();return}
          r.review[k]=true;
        }else if(part==='sample'){
          if(r.review[k]){const v=block.querySelector('.review');v.hidden=!v.hidden;b.textContent=v.hidden?'Ver modelo':'Pechar modelo';return}
          r.seen[k]=!r.seen[k];
        }else if(part==='again'){
          (r.hist[k]??=[]).push(r.answers[k]||'Resposta en papel');
          delete r.answers[k];delete r.review[k];delete r.seen[k];delete r.hand[k];
          Object.keys(r.marks).filter(x=>x.startsWith(k+'c')).forEach(x=>delete r.marks[x]);
        }else return;
        render(i);summary();
        const next=part==='again'?field(i,'writing'):field(i,part);
        next?.focus({preventScroll:true});
        if(part==='again')next?.scrollIntoView({block:'center'});
        else if(part==='compare'||r.seen[k]){const feedback=block.querySelector('.review');feedback.tabIndex=-1;feedback.focus({preventScroll:true});feedback.scrollIntoView({block:'start'})}
        remember(true);
      });
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
    }
    if(!d.exam&&/secuencia didáctica\s*$/i.test(d.title)&&pages.every(p=>!p.bank&&!p.options)){
      reading();return;
    }
    const go=i=>{r.at=i;$('#menu').open=false;show(true)};
    function warn(t){$('#warn').textContent=t}
    document.addEventListener('input',e=>{
      if(e.target.id!=='writing'||r.submitted)return;
      const k=key(r.at);r.answers[k]=e.target.value;
      if(r.review[k]){
        delete r.review[k];r.seen[k]=false;
        Object.keys(r.marks).filter(x=>x.startsWith(k+'c')).forEach(x=>delete r.marks[x]);
        $('.review')?.remove();$('#again')?.remove();
        if($('#sample'))$('#sample').textContent='Estudar o modelo';
      }
      words();persist();
    });
    document.addEventListener('change',e=>{
      const el=e.target,k=key(r.at);
      if(el.id==='paper'){r.hand[k]=el.checked;if(!attempted(r.at)){delete r.review[k];r.seen[k]=false;show();return}}
      if(el.dataset.mark)r.marks[el.dataset.mark]=el.checked;
      if(el.dataset.bank&&!r.submitted){r.answers[el.dataset.bank]=el.value;delete r.review[el.dataset.bank];el.closest('section').querySelector('[role=status]')?.remove()}
      persist();
    });
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const i=r.at,k=key(i),a=b.dataset;
      if(a.go!=null)return go(+a.go);
      if(a.option!=null){if(r.submitted)return;r.choices[i]=+a.option;show();return}
      if(a.judge!=null){
        const j=+a.judge,id=k+'b'+j,answer=r.answers[id],row=pages[i].bank[j];
        if(!answer){$('#q'+j).focus();return}
        r.review[id]=true;
        api?.recordAttempt?.({key:id,status:answer===row[1]?'correct':'incorrect',answer,expected:row[1],question:row[0],source:'study',version:'329'});
        show();$('[data-judge="'+j+'"]').focus({preventScroll:true});return;
      }
      switch(b.id){
        case 'prev':return go(i-1);
        case 'next':return go(i+1);
        case 'start':return go(0);
        case 'compare':
          if(!attempted(i))return warn('Escribe a resposta ou indica que a fixeches en papel.');
          r.review[k]=true;break;
        case 'sample':if(r.review[k]){const e=$('.review');e.hidden=!e.hidden;b.textContent=e.hidden?'Ver modelo':'Pechar modelo';return}r.seen[k]=!r.seen[k];break;
        case 'again':
          (r.hist[k]??=[]).push(r.answers[k]||'Resposta en papel');
          // Os borradores voluntarios anteriores quedan no historial desta tarefa.
          delete r.answers[k];delete r.review[k];delete r.seen[k];delete r.hand[k];
          Object.keys(r.marks).filter(x=>x.startsWith(k+'c')).forEach(x=>delete r.marks[x]);break;
        case 'submit':if(!tasks.every(attempted))return;r.submitted=true;r.submittedAt331=new Date().toISOString();return go(0);
        case 'reset':
          (state.attempts331??=[]).push({id:globalThis.crypto?.randomUUID?.()||String(Date.now()),submittedAt:r.submittedAt331||null,recordedAt:new Date().toISOString(),title:d.title,version:d.version||null,format:'studyBook329',run:JSON.parse(JSON.stringify(r)),criteria:tasks.map(j=>{const x=branch(pages[j],j);return [j,key(j),x.check||[],x.rubric||'']})});
          state.prior.push(...tasks.map(j=>['Intento '+(1+state.prior.length/tasks.length)+' · '+pages[j].heading+' · '+(branch(pages[j],j).name||''),branch(pages[j],j).bank?.map(([v],n)=>v+' · '+(r.answers[key(j)+'b'+n]||'—')).join('\n')||r.answers[key(j)]||(r.hand[key(j)]?'Resposta en papel':'—')]));
          r=state.run=fresh();return go(0);
        case 'zoom':state.big=!state.big;document.body.classList.toggle('big',!!state.big);b.setAttribute('aria-pressed',String(!!state.big));persist();return;
        default:return;
      }
      show();
      if(b.id==='again')$('#writing').focus();
      else if(b.id==='compare'||r.seen[k])$('.review')?.scrollIntoView({block:'start'});
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#menu').open){$('#menu').open=false;$('summary').focus()}});
    document.body.classList.toggle('big',!!state.big);
    $('#zoom').setAttribute('aria-pressed',String(!!state.big));
    show();
  }

  window.TribecaEstudo=(html,content)=>{
    if(typeof html!=='string'||typeof content!=='string'||!content.startsWith(prefix))return html;
    try{
      const data=JSON.parse(content.slice(prefix.length));
      if(data.kind==='filosofia'&&Array.isArray(data.pages)&&data.pages.length){
        return "<!doctype html><html lang=\"gl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Historia da Filosofía</title>\n<style>\n*{box-sizing:border-box;min-width:0}html{scroll-padding-top:5rem}body{--paper:#fffdfb;--ink:#252032;--berry:#8a385e;--blue:#404f9a;--hair:#dfd7da;margin:0;color:var(--ink);background:var(--paper);font:1.1rem/1.6 Georgia,'Times New Roman',serif;overflow-wrap:anywhere;-webkit-text-size-adjust:100%}body.big{font-size:1.32rem}button,select,summary,small,.overline,header,aside b,dt,h3,.checks,.row,.links,.steps b,#warn{font:500 .94rem/1.45 system-ui,sans-serif}\nheader{background:#fff9fc;border-top:3px solid #c65d89;border-bottom:1px solid var(--hair);position:sticky;top:0;z-index:2}header>div,footer,.row,.choose{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#main,header>div,footer{max-width:49rem;margin:auto;padding-inline:clamp(.85rem,4vw,2.7rem)}main{padding-block:clamp(1rem,3vw,2rem) .5rem}header>div{padding-block:3px;position:relative}#bar{flex:1;text-align:right;font-size:.81rem}progress{display:block;width:100%;height:4px;accent-color:var(--berry)}footer{padding-block:.8rem 2rem;border-top:1px solid var(--hair);margin-top:1.2rem}#where{font:600 .85rem system-ui;color:#635a67}\nbutton,summary,select{cursor:pointer;min-height:44px;background:white;color:var(--berry);border:1px solid #cdbac4;border-radius:.55rem;padding:.54rem .8rem;font-weight:650;max-width:100%;margin:2px 0}\nsummary{display:flex;align-items:center;gap:.45rem;background:none;border:0;padding:.48rem .3rem}summary::before{content:'☰';font-size:1.05rem}details[open] summary::before{content:'×'}summary::-webkit-details-marker{display:none}\nbutton:disabled{opacity:.55;cursor:default}button:not(:disabled):hover,summary:hover,.jump[aria-current]{background:#fbeaf1;color:#75234b}\nbutton.primary,#next,button[aria-pressed=true]{color:white;background:var(--berry);border-color:var(--berry)}button.primary:hover,#next:hover,button[aria-pressed=true]:hover{background:#72274b;color:white}button:focus-visible,summary:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid var(--blue);outline-offset:3px}h1:focus{outline:none}\n#index{position:absolute;inset:auto .6rem auto .6rem;top:100%;max-height:70vh;overflow:auto;overscroll-behavior:contain;background:white;padding:.7rem;border:1px solid var(--hair);box-shadow:0 12px 24px #25162b12}\n.jump{display:block;text-align:left;width:100%;border:0;border-bottom:1px solid var(--hair);border-radius:0;color:var(--blue)}h1{font-size:clamp(1.58em,4vw,2.12em);font-weight:500;line-height:1.14;letter-spacing:-.025em;margin:.4rem 0 1.15rem;text-wrap:balance}p{margin:.75em 0}\n.overline{font-size:.77rem;letter-spacing:.085em;text-transform:uppercase;font-weight:700;color:var(--berry)}h3,aside b,dt,.steps b{color:var(--blue);font-weight:700}h3{margin:1rem 0 .4rem}figure{margin:1.55rem 0 1.15rem}figcaption{font:600 .92rem/1.5 system-ui,sans-serif;color:var(--blue)}.flow{margin:.65rem 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.6rem),1fr));list-style:none;gap:12px;counter-reset:idea}.flow li{border-top:3px solid #6478d3;counter-increment:idea;padding-block:.55rem;font:500 .92rem/1.42 system-ui,sans-serif}.flow li:nth-child(2n){border-color:#c65d89}.flow li:before{content:counter(idea,decimal-leading-zero);color:var(--berry);font:600 .78rem system-ui;letter-spacing:.06em}.flow b{display:block;color:#2d3058;margin:.2rem 0}.flow span{color:#4b4352}@media(max-width:600px){.flow{display:block}.flow li{border-top:0;border-left:3px solid #6478d3;padding:.3rem 0 .58rem .9rem;margin:.5rem 0}.flow b{display:inline;margin-left:.6rem}.flow span{display:block}}aside,.review{padding:.75rem 1rem;margin:1.15rem 0;background:#f5f5fc;border-left:3px solid #6478d3}aside p,.review p{margin:.5rem 0}aside{background:#fff8e6;border-color:#e5b84e}aside b{color:#75581b}\na{display:block;padding:.68em 0;color:var(--blue);text-decoration-thickness:1px;text-underline-offset:.2em}dt{margin-top:.7rem}dd{margin:0 0 .9rem}.steps{padding-left:1.25rem}.steps li{padding:.55rem 0 .55rem .3rem;border-bottom:1px solid var(--hair)}.steps li::marker{font-weight:bold;color:var(--berry)}\n.work{border-top:1px solid var(--hair);margin:1.25rem 0;padding-top:.9rem}.work>label{font-weight:bold}textarea{width:100%;max-width:100%;display:block;resize:vertical;font:inherit;font-size:max(1em,16px);line-height:1.55;border:1px solid #a99ba5;padding:.75rem;border-radius:.55rem;background:white;color:inherit;margin-top:.7rem}select{font-size:1rem;white-space:normal;text-overflow:ellipsis}small{color:#5d5867;font-size:.84rem}input[type=checkbox]{flex-shrink:0;height:20px;width:20px;accent-color:var(--berry);margin:.1rem .5rem .1rem 0}.paper,.checks label{display:flex;align-items:center;min-height:44px;cursor:pointer}.checks{list-style:none;padding:0}.checks li{border-top:1px solid #dcdcea}.bank section{padding-block:1rem;border-bottom:1px solid var(--hair)}.bank label{display:block;margin-bottom:.6rem}.bank select{margin-right:.5rem}.right{color:#186242}.retry,#warn{color:#942647}.choose{justify-content:flex-start;margin-bottom:1rem}#zoom{border:0;background:transparent;color:var(--blue)}#zoom[aria-pressed=true]{background:#e5e9ff}\n@media(max-width:380px){button{padding:.5rem .6rem}#bar{font-size:.74rem}footer{gap:4px}}\n@media(max-height:420px){header{position:relative}}\n@media print{header,footer,button,summary,.paper{display:none}main{max-width:none;padding:0}textarea{border:0}body{color:black;background:white}}\n.reading331 .chapter{padding-block:.65rem 1.65rem;scroll-margin-block-start:4rem}\n.reading331 .chapter+.chapter{border-top:1px solid var(--hair);padding-top:2rem}\n.reading331 h1{margin-bottom:1.55rem;font-size:clamp(1.63em,4vw,2.1em)}\n.reading331 h2{line-height:1.17;margin:0 0 .75em;font-size:clamp(1.32em,3.8vw,1.56em);font-weight:500;letter-spacing:-.02em;color:#713350;text-wrap:pretty}\n.reading331 .work{border:0;padding:0;margin:1.55rem 0 .75rem}\n.reading331 .work>label{display:block;color:#403255;font-weight:600;line-height:1.42}\n.reading331 .work [role=status]{font:500 1rem/1.5 system-ui;color:#942647}\n.reading331 #balance{margin-bottom:2.5rem}\n.reading331 textarea{field-sizing:content;min-height:8rem}\n.reading331 :is(textarea,button,input){scroll-margin-block:5rem 1rem}\n.reading331 .chapter h2:focus{outline:none}\n.reading331 .chapter h2:focus-visible{outline:2px solid var(--blue);outline-offset:.25rem}\n@media (prefers-reduced-motion:no-preference){.reading331 button,.reading331 summary{transition:background-color .14s,color .14s}.reading331 .review{animation:review331 150ms ease-out}@keyframes review331{from{opacity:.55}to{opacity:1}}}\n@media print{.reading331 .work,.reading331 .review,.reading331 figure{break-inside:avoid}.reading331 h2{break-after:avoid}.reading331 textarea{height:auto}}\n</style></head><body>\n<header><div><details id=\"menu\"><summary>Índice</summary><nav id=\"index\" aria-label=\"Apartados\"></nav></details><div id=\"bar\"><span id=\"progress\"></span><progress id=\"meter\" aria-label=\"Traballo revisado\" max=\"100\" value=\"0\"></progress></div><button id=\"zoom\" aria-label=\"Ampliar a letra\">A+</button></div></header>\n<main id=\"main\"></main>\n<footer><button id=\"prev\">← Anterior</button><span id=\"where\"></span><button id=\"next\">Seguinte →</button></footer>\n<script>"+'('+philosophyBook.toString()+')('+json(data)+');'+"</script></body></html>";
      }
      const marker="const api=window.TribecaResourceState,key='arte.gl.1.'";
      if(data.kind==='arte'&&html.includes(marker)){
        const init='const estudo327=('+openEdition.toString()+')('+json(data.records)+','+json(data.lab328||null)+','+practiceDesk.toString()+');\n';
        // Insertar los datos al final del proceso para no volver a modificar texto de la edición.
        return html.replaceAll('${para(w.form)}','${para(w.form)}${estudo327(w,"diagram")}')
          .replaceAll('${para(w.sense)}','${para(w.sense)}${estudo327(w,"compare")}')
          .replace(marker,()=>init+marker);
      }
      if(data.kind==='historia'&&Number.isInteger(data.n)&&html.includes('id="quick"')){
        return html.replace(/<\/body>\s*<\/html>\s*$/i,tail=>'<script>('+historyLab.toString()+')('+json(data)+','+practiceDesk.toString()+');</script>'+tail);
      }
    }catch(error){console.warn('[Tribeca] Edición complementaria no disponible.')}
    return html;
  };
})();
