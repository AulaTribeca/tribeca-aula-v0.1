/* Capa de lectura para recursos de aula. La edición y las láminas viajan con
   el material autorizado. Nunca se solicitan datos desde el visor. */
(() => {
  'use strict';
  const prefix='tribeca-estudo-327:';
  const json=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');

  // Estas funciones se ejecutan dentro del documento de la actividad. Se conserva
  // su navegación, sus imágenes acreditadas, el diccionario y la clave de progreso.
  function openEdition(records) {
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

    return (w,stage)=>{
      const r=records[w.id];
      if(!r)return '';
      if(stage==='diagram'){
        return r.diagram?'<div class="est327">'+r.diagram+'</div>':'';
      }
      const source=/^https:\/\//.test(r.url)?'<p>'+link(r.url,'Consultar a referencia da obra')+'</p>':'';
      return '<div class="est327">'+cap('Diálogo con outra obra')+para(r.compare)+source+
        '<details data-pair327="'+esc(w.id)+'"><summary>Comparar dúas láminas do museo</summary><div data-mount327></div></details></div>';
    };
  }

  function historyLab(data) {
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
    root.innerHTML=`<style>
      :host{display:block;min-width:0;font:1rem/1.6 system-ui;color:#183e39;--leaf:#144735;--copper:#91502f;--cream:#fffdf7}
      [hidden]{display:none!important}*{box-sizing:border-box}button,textarea{font:inherit;color:inherit}button,summary{cursor:pointer;min-height:44px;font-weight:650}
      button{border:1px solid #90ada1;background:#fffefa;padding:.5rem .85rem;border-radius:9px}
      a{color:var(--leaf);font-weight:680;text-underline-offset:.23em}
      button:hover,summary:hover{filter:brightness(.93)}:focus-visible{outline:3px solid #d88331;outline-offset:2px}
      #open{margin:12px 0;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;text-align:left;width:100%;gap:14px;padding:15px clamp(13px,3vw,26px);background:var(--leaf);color:white;border:0;border-radius:14px}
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
    <dialog aria-labelledby="question"><header><b>Tema ${data.n} · Práctica PAU</b><button id="close" autofocus>Pechar ×</button></header>
    <main><h2 id="question">${esc(data.question)}</h2>
    <nav aria-label="Práctica guiada">${['Situar','Interpretar','Redactar','Relacionar'].map((v,i)=>'<button aria-pressed="'+(i===0)+'" aria-controls="step'+i+'">'+v+'</button>').join('')}</nav>
    <section id="step0"><small>01 · Catro fitos</small><h3>Que cambiou entre un feito e o seguinte?</h3>
    <ol>${data.timeline.map(([date,event])=>'<li><b>'+esc(date)+'</b><span>'+esc(event)+'</span></li>').join('')}</ol>
    <button id="practice">Practicar sen as datas</button></section>
    <section id="step1" hidden><small>02 · Lectura crítica</small><h3>${esc(data.source)}</h3>${ref}
    <p>Identifica quen produciu esta fonte e con que propósito. Escolle un dato ou unha expresión concreta. Que lle permite afirmar a quen investiga e que deixaría sen probar?</p>
    <details><summary>Contrastar a miña lectura</summary>${para(data.read)}</details>
    <details><summary>Como comentar un documento</summary>
    <p>Comeza pola natureza da fonte, a autoría, a data e o público. Distingue a data do documento da dos feitos que conta. Se é unha gráfica, comproba a unidade, a escala e o intervalo temporal.</p>
    <p>Formula a idea central e apóiaa en dúas evidencias distintas. Relaciona cada unha cunha causa ou consecuencia concreta. Unha lei amosa que se regulou. Para determinar se chegou a aplicarse, busca outra fonte, por exemplo un expediente ou unha serie estatística.</p>
    <p>Pecha explicando a utilidade e os límites da fonte. Nun cartel analiza tamén o encadre e a emoción que pretende provocar. Nun mapa le a lenda e compara as distribucións antes de propoñer causas.</p></details></section>
    <section id="step2" hidden><small>03 · Argumentación</small><h3>Defende a túa resposta</h3>
    <label for="draft">Responde á pregunta inicial. Relaciona as causas cos feitos e explica o alcance dos cambios.</label>
    <textarea id="draft" placeholder="Borrador persoal"></textarea><output for="draft">0 palabras</output> · <small>Consérvase mentres este recurso siga aberto.</small>
    <details><summary>Ler unha resposta modelo</summary>${para(data.answer)}</details>
    <aside class="note"><b>Evita esta confusión</b>${para(data.trap)}</aside></section>
    <section id="step3" hidden><small>04 · Conexións entre temas</small><h3>Onde encaixa este proceso?</h3>
    <p>Estuda cada período xunto cos cambios sociais e económicos. Os números remiten aos temas da aula.</p>
    <ul>${blocks.map(([name,ids])=>'<li><b>'+name+'</b>'+ids.map(i=>i===data.n?'<strong aria-current="true">['+i+']</strong>':i).join(' · ')+'</li>').join('')}</ul>
    <details><summary>Un exemplo de comparación</summary><p>En 1812 a Constitución atribúe a soberanía á nación. En 1845 a Coroa e as Cortes presentan o texto como resultado dun acordo entre ambas. O contraste permite explicar o peso político da monarquía no liberalismo moderado. Para comparar, aplica o mesmo criterio aos dous casos e interpreta a diferenza.</p></details>
    <p><a href="https://ciug.gal/pau/historiaespana" target="_blank" rel="noopener noreferrer">Modelo e orientacións da CIUG ↗</a></p></section>
    </main></dialog>`;
    const q=s=>root.querySelector(s),box=q('dialog');
    q('#open').onclick=()=>box.showModal();
    q('#close').onclick=()=>box.close();
    q('#draft').oninput=e=>{q('output').textContent=(e.target.value.match(/\S+/g)||[]).length+' palabras'};
    q('#practice').onclick=e=>{
      const hide=!q('ol b').hidden;
      root.querySelectorAll('ol b').forEach(el=>el.hidden=hide);
      e.currentTarget.textContent=hide?'Comprobar as datas':'Practicar sen as datas';
    };
    root.querySelectorAll('nav button').forEach(button=>button.onclick=()=>{
      root.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',el===button));
      root.querySelectorAll('section').forEach(el=>el.hidden=el.id!==button.getAttribute('aria-controls'));
      box.scrollTop=0;
    });
  }

  window.TribecaEstudo=(html,content)=>{
    if(typeof html!=='string'||typeof content!=='string'||!content.startsWith(prefix))return html;
    try{
      const data=JSON.parse(content.slice(prefix.length));
      const marker="const api=window.TribecaResourceState,key='arte.gl.1.'";
      if(data.kind==='arte'&&html.includes(marker)){
        const init='const estudo327=('+openEdition.toString()+')('+json(data.records)+');\n';
        // Insertar los datos al final del proceso para no volver a modificar texto de la edición.
        return html.replaceAll('${para(w.form)}','${para(w.form)}${estudo327(w,"diagram")}')
          .replaceAll('${para(w.sense)}','${para(w.sense)}${estudo327(w,"compare")}')
          .replace(marker,()=>init+marker);
      }
      if(data.kind==='historia'&&Number.isInteger(data.n)&&html.includes('id="quick"')){
        return html.replace(/<\/body>\s*<\/html>\s*$/i,tail=>'<script>('+historyLab.toString()+')('+json(data)+');</script>'+tail);
      }
    }catch(error){console.warn('[Tribeca] Edición complementaria no disponible.')}
    return html;
  };
})();
