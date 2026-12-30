import { test, expect } from '@playwright/test';
import { QA_IDS, installAnonymousSyntheticStudent } from './fixtures/browser-classroom.mjs';

test('Detalle docente ficticio: legibilidad, teclado y apertura de recurso', async ({ page }, testInfo) => {
  await page.route(/\/rest\/v1\//, route => route.abort());
  await page.goto('./#inicio', {waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(({classId}) => {
    const state=window.TribecaAuth;
    if(state.client || state.session || state.profile.username!=='tribeca_qa_alumno') throw new Error('Requiere contexto ficticio');
    state.profile.role='teacher';
    document.body.classList.add('is-teacher');
    window.TribecaRenderInlineSection('classroomDetail',{classId,manageClass:'1'});
  },{classId:QA_IDS.classId});
  const detail=page.locator('.classroom-detail-v92');
  await expect(detail).toBeVisible();
  const subject=detail.locator('.classroom-subject-card-v92');
  await subject.locator(':scope > summary').click();
  const title=subject.getByLabel('Nombre de la unidad');
  await expect(title).toBeVisible();
  await subject.locator('.classroom-unit-card-v92 > summary').click();
  const controls=await detail.locator('button:visible, input[name="title"]:visible').evaluateAll(els=>els.map(el=>({height:el.getBoundingClientRect().height,font:parseFloat(getComputedStyle(el).fontSize)})));
  expect(controls.length).toBeGreaterThan(3);
  expect(Math.min(...controls.map(el=>el.height))).toBeGreaterThanOrEqual(44);
  expect(Math.min(...controls.map(el=>el.font))).toBeGreaterThanOrEqual(14);
  expect(await title.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  await title.focus(); await page.keyboard.press('Tab');
  await expect(subject.getByRole('button',{name:'Añadir unidad',exact:true})).toBeFocused();
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect.poll(()=>page.evaluate(()=>document.querySelector('.classroom-detail-v92 .ta-class-title h1').getBoundingClientRect().top-document.querySelector('#appHeader').getBoundingClientRect().bottom), {message:'El encabezado no debe tapar el título de la clase'}).toBeGreaterThanOrEqual(-2);
  if(process.env.TRIBECA_QA_SCREENSHOTS==='1') await page.screenshot({path:testInfo.outputPath('teacher-classroom.png'),fullPage:true});
  const row=subject.locator('.classroom-material-row').filter({hasText:'Actividad interactiva de prueba QA'});
  // En táctil puede utilizar el visor interno en vez de una pestaña nueva.
  await row.getByRole('button',{name:'Abrir',exact:true}).click();
  const viewer=page.locator('#ta267MaterialViewer');
  await expect(viewer).toBeVisible();
  const frame=viewer.frameLocator('iframe[title="Recurso interactivo"]');
  await expect(frame.locator('#qa-interactive-proof')).toBeVisible();
  await frame.locator('#qa-check').click();
  await expect(frame.locator('#qa-answer')).toHaveText('Funciona');
});

test('Abrir material HTML de Storage desde el aula usa el visor también en táctil',async({page,context})=>{
  const url='https://fuhkvjyfwkggjaqxfsgv.supabase.co/storage/v1/object/public/tribeca-public-assets/qa/open.html';
  await context.route(url,route=>route.fulfill({contentType:'text/plain',headers:{'access-control-allow-origin':'*'},body:'<!doctype html><html><body><h1 id="storage-proof">Actividad de Storage</h1></body></html>'}));
  await page.route(/\/rest\/v1\//,route=>route.abort());
  await page.goto('./');
  await expect(page.locator('#t16LoginForm')).toBeVisible();
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(({id,classId,url})=>{
    const state=window.TribecaAuth;
    if(state.client || state.session) throw new Error('Requiere contexto ficticio');
    const m=state.data.materials.find(m=>m.id===id);m.embed_code='';m.embed_url=url;
    state.profile.role='teacher';document.body.classList.add('is-teacher');
    window.TribecaRenderInlineSection('classroomDetail',{classId,manageClass:'1'});
  },{id:QA_IDS.interactiveId,classId:QA_IDS.classId,url});
  const subject=page.locator('.classroom-subject-card-v92');
  await subject.locator(':scope > summary').click();
  await subject.locator('.classroom-unit-card-v92 > summary').click();
  await subject.locator('.classroom-material-row').filter({hasText:'Actividad interactiva de prueba QA'}).getByRole('button',{name:'Abrir',exact:true}).click();
  const viewer=page.locator('#ta267MaterialViewer');
  await expect(viewer).toBeVisible();
  const resource=viewer.frameLocator('iframe').frameLocator('#resourceFrame');
  await expect(resource.locator('#storage-proof')).toHaveText('Actividad de Storage');
  await viewer.locator('[data-ta267-viewer-close]').click();
  await expect(viewer).toHaveCount(0);
});

test('Talleres privados, cambio de herramienta y trazos temporales', async ({page})=>{
  await page.route(/\/rest\/v1\//,r=>r.abort());
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible();
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(()=>{
    const state=window.TribecaAuth;
    if(state.client||state.session||state.profile.username!=='tribeca_qa_alumno')throw Error('Solo para el aula ficticia');
    state.profile.role='teacher';
    document.body.classList.add('is-teacher');
    const rows=['syntagma','vistas','quimica','fisica','english','atlas'].map(slug=>({slug,title:slug,hidden:true,version:'QA'}));
    state.client={from(name){
      if(name!=='tribeca_workshops')throw Error('Solo talleres ficticios');
      return {select:()=>({order:async()=>({data:rows}),eq:(_,slug)=>({single:async()=>({data:{html:'<p id="qa">'+slug+'</p>'}})})})};
    }};
    window.openTool('workshops');
  });
  const root=page.locator('#ta309-workshops');
  await expect(root.locator('.ts-plate')).toHaveCount(6);
  await expect(root.locator('.ts-art')).toHaveCount(6);
  const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(await overflow()).toBeLessThanOrEqual(2);
  await root.locator('.ts-plate[data-ta309-open=atlas]').click();
  await expect(root.frameLocator('iframe').locator('#qa')).toHaveText('atlas');
  await root.locator('[data-pen]').click();
  const sheet=root.locator('.ts-overlay');
  await sheet.click({position:{x:28,y:30}});
  await expect(sheet.locator('path')).toHaveCount(1);
  await root.locator('[data-undo]').click();
  await expect(sheet.locator('path')).toHaveCount(0);
  await root.locator('[data-pen]').click();
  await root.locator('select').selectOption('fisica');
  await expect(root.frameLocator('iframe').locator('#qa')).toHaveText('fisica');
  expect(await overflow()).toBeLessThanOrEqual(2);
  await root.locator('[data-ta309-back]').click();
  await expect(root.locator('.ts-continue')).toContainText('Movimiento');
});

test('Edición privada de ciencias sociales, contraste visual y lectura de fuentes', async ({page})=>{
  await page.route(/\/rest\/v1\//,route=>route.abort());
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.TribecaEstudo==='function');
  const docs=await page.evaluate(()=>{
    const apply=(html,object)=>window.TribecaEstudo(html,'tribeca-estudo-327:'+JSON.stringify(object));
    const a=`<!doctype html><html><body><main></main><script>
      const D={code:'qa',works:[{id:'a01'}]},G={names:{a01:['A','A'],a02:['B','B'],a03:['C','C']}};
      const api=window.TribecaResourceState,key='arte.gl.1.'+D.code;
      const esc=String,cap=String,para=String,link=String,srcNote=()=>'',thumb=()=>'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
      const w=D.works[0];
      document.querySelector('main').innerHTML=\`\${para(w.form)}\${para(w.sense)}\`;
    </script></body></html>`;
    return [apply(a,{kind:'arte',records:{a01:{form:'Lectura formal',sense:'Sentido',compare:'Comparación',diagram:'<figure>Esquema</figure>',pair:'a02'}}}),
      apply('<!doctype html><html><body><nav id="quick"></nav></body></html>',{kind:'historia',n:12,question:'Pregunta',source:'Documento',timeline:[['1812','Feito']],read:'Lectura',answer:'Modelo',trap:'Exemplo'})];
  });
  await page.setContent(docs[0]);
  await expect(page.locator('main')).toContainText('Lectura formal');
  await page.locator('summary').click();
  await expect(page.locator('.pair327 figure')).toHaveCount(2);
  await page.locator('select').selectOption('a03');
  await expect(page.locator('.pair327 figure').last()).toContainText('C · C');
  await page.setContent(docs[1]);
  await page.locator('#estudo327 #open').click();
  const lab=page.locator('#estudo327 dialog');
  await expect(lab).toBeVisible();
  await lab.getByText('Practicar sen as datas').click();
  await expect(lab.locator('ol b')).toBeHidden();
  await lab.getByText('Redactar',{exact:true}).click();
  await lab.locator('textarea').fill('Proba escrita');
  await expect(lab.locator('output')).toHaveText('2 palabras');
  await lab.locator('#step2 summary').click();
  await expect(lab.locator('#step2 details')).toContainText('Modelo');
  expect(await lab.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBeTruthy();
  await lab.locator('#close').click();
  await expect(lab).toBeHidden();
});

test('El atlas privado conserva el aislamiento y los controles en el visor',async({page})=>{
  await page.route(/\/rest\/v1\//,route=>route.abort());
  await page.goto('./');
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(({id,classId})=>{
    const state=window.TribecaAuth;
    if(state.client || state.session) throw new Error('Requiere contexto ficticio');
    const m=state.data.materials.find(m=>m.id===id);
    m.subject='Historia de España';m.embed_url='';
    m.embed_code='<!doctype html><html lang="gl"><body><nav id="quick"></nav><main>Lectura de fontes</main></body></html>';
    m.embed_code=window.TribecaEstudo(m.embed_code,'tribeca-estudo-327:'+JSON.stringify({kind:'historia',n:1,question:'Pregunta',timeline:[['1812','Feito']],answer:'Modelo',read:'Documento',trap:'Erro'}));
    state.profile.role='teacher';document.body.classList.add('is-teacher');
    window.TribecaRenderInlineSection('classroomDetail',{classId,manageClass:'1'});
  },{id:QA_IDS.interactiveId,classId:QA_IDS.classId});
  const subject=page.locator('.classroom-subject-card-v92');
  await subject.locator(':scope > summary').click();
  await subject.locator('.classroom-unit-card-v92 > summary').click();
  await subject.locator('.classroom-material-row').filter({hasText:'Actividad interactiva de prueba QA'}).getByRole('button',{name:'Abrir',exact:true}).click();
  const viewer=page.locator('#ta267MaterialViewer');
  await expect(viewer).toBeVisible();
  const f=viewer.locator('iframe');
  await expect(f).toHaveAttribute('sandbox',/allow-scripts/);
  expect(await f.getAttribute('sandbox')).not.toContain('allow-same-origin');
  const doc=viewer.frameLocator('iframe');
  await doc.getByRole('button',{name:/Obradoiro de fontes/}).click();
  await expect(doc.locator('ol b')).toHaveText('1812');
  await doc.locator('#practice').click();
  await expect(doc.locator('ol b')).toBeHidden();
  await doc.locator('#close').click();
  await viewer.locator('[data-ta267-viewer-close]').click();
  await expect(viewer).toHaveCount(0);
});

test('Práctica de fontes e láminas · revisión e recuperación sen sesión',async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100%;height:90vh;border:none}</style><iframe sandbox="allow-scripts allow-forms allow-popups allow-modals"></iframe>');
  await page.addScriptTag({path:'tribeca-estudio.js'});
  await page.addScriptTag({path:'resource-progress.js'});
  await page.evaluate(()=>{
    const m='practica-qa';
    window.TribecaAuth={profile:{id:'qa',role:'student'},data:{resourceProgress:[]}};
    const f=document.querySelector('iframe');
    addEventListener('message',e=>{
      if(e.source===f.contentWindow&&e.data?.state?.activity){
        window.TribecaAuth.data.resourceProgress=[{material_id:m,user_id:'qa',state:{bridge:e.data.state}}];
      }
    });
    const check=['Proba A','Proba B','Conclusión'];
    const task={key:'doc-qa',kind:'source',title:'Lectura',n:25,task:'Interpreta os datos.',model:'Unha interpretación',excerpt:'Ano | Valor\n1850 | 30',source:'Proba',check};
    const h={kind:'historia',n:25,question:'Texto de proba',timeline:[['1850','Un feito']],answer:'Modelo',read:'Documento',trap:'Erro',lab328:{tasks:[task]}};
    const html=`<!doctype html><html lang="gl"><body><nav id="quick"></nav><script>
    window.Hist={state:window.TribecaResourceState.load()||{},save(){window.TribecaResourceState.save(this.state,40)}};
    </script></body></html>`;
    const load=(doc,data)=>{f.srcdoc=window.TribecaProgress.injectBridgeIntoHtml(window.TribecaEstudo(doc,'tribeca-estudo-327:'+JSON.stringify(data)),m)};
    window.loadQAHistory=()=>load(html,h);
    window.loadQAArt=()=>load(`<!doctype html><html lang="gl"><body><section id="sec0"><h1>Sala</h1></section><script>
      const D={code:'qa',works:[{id:'a01'}],type:'atlas'},G={names:{a01:['Primeira'],a02:['Segunda']}};
      const api=window.TribecaResourceState,key='arte.gl.1.'+D.code;
      const S={},thumb=()=>'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',srcNote=()=>'',persist=()=>{};
    </script></body></html>`,{kind:'arte',records:{},lab328:{tasks:[{...task,kind:'visual',excerpt:'',ids:['a01','a02'],key:'pair-qa'}],extras:[{kind:'extension',key:'work-qa',title:'Estudo',look:'Debuxa o ritmo',author:'Anónimo',tech:'Acuarela',site:'Colección',date:'1900',url:'https://example.org/',task:'Analiza',model:'Lectura ampliada',check}]}});
    window.loadQAHistory();
  });
  const doc=page.frameLocator('iframe'),desk=doc.locator('#caderno328');
  await doc.locator('#document').click();
  await expect(desk.locator('tbody td')).toHaveText('30');
  await desk.locator('#review').click();
  await expect(desk.locator('.review')).toBeHidden();
  await desk.locator('textarea').fill('Unha proba persoal');
  await desk.locator('#review').click();
  await desk.locator('[data-criterion]').first().check();
  await expect.poll(()=>page.evaluate(()=>window.TribecaAuth.data.resourceProgress[0]?.state.bridge.activity.practice328?.['doc-qa']?.checks?.[0])).toBe(true);
  await desk.locator('#close').click();
  await page.evaluate(()=>window.loadQAHistory());
  await expect(desk.locator('textarea')).toHaveCount(0);
  await doc.locator('#document').click();
  await expect(desk.locator('textarea')).toHaveValue('Unha proba persoal');
  await expect(desk.locator('[data-criterion]').first()).toBeChecked();
  await page.evaluate(()=>window.loadQAArt());
  await doc.locator('.start328 button').first().click();
  await expect(desk.locator('.pair img')).toHaveCount(2);
  await desk.locator('[data-zoom]').first().click();
  await desk.locator('#plus').click();
  await desk.locator('#back').click();
  await desk.locator('#paper').click();
  await expect(desk.locator('.review')).toBeVisible();
  expect(await desk.locator('#desk').evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBeTruthy();
  await desk.locator('#close').click();
  await doc.getByRole('button',{name:/Outra obra/}).click();
  const extra=doc.locator('#ampliacion328');
  await expect(extra.locator('small')).toHaveText('Historia da Arte');
  await expect(extra).not.toContainText('undefined');
  await extra.locator('.reading summary').click();
  await expect(extra.locator('.reading')).toContainText('Lectura ampliada');
  await extra.locator('#paper').click();
  await extra.locator('#reread').click();
  await expect(extra.locator('.reading')).toHaveAttribute('open','');
  expect(errors).toEqual([]);
});

test('Caderno privado · escritura, recuperación, conceptos e proba',async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100%;height:90vh;border:none}</style><iframe sandbox="allow-scripts allow-forms allow-popups allow-modals"></iframe>');
  await page.addScriptTag({path:'tribeca-estudio.js'});
  await page.addScriptTag({path:'resource-progress.js'});
  await page.evaluate(()=>{
    const m='caderno-qa';
    window.TribecaAuth={profile:{id:'qa',role:'student'},data:{resourceProgress:[]}};
    const f=document.querySelector('iframe');
    const qa=window.TribecaAuth;
    qa.client={from(){let row;return {insert(v){row=v;return this},update(v){row=v;return this},eq(){return this},select(){return this},async single(){return {data:row}},maybeSingle(){return this.single()}}}};
    const text={heading:'Argumentar',flow:['Análise',['Inicio','Primeiro paso'],['Fin','Segundo paso']],ask:'Unha proba?',name:'A',model:'Modelo <sen código>',check:['Criterio']};
    const bank={heading:'Distinguir',items:['Un','Dous'],bank:[['Concepto','Dous','Explicación']]};
    window.openQA329=(exam=false)=>{
      const h={kind:'filosofia',title:'Proba',exam,pages:exam?[{heading:'Opcional',options:[text,{...text,name:'B',model:'Segundo modelo'}]},bank]:[text,bank]};
      f.dataset.tribecaProgressMaterial=exam?'exam-qa':m;
      f.srcdoc=window.TribecaProgress.injectBridgeIntoHtml(window.TribecaEstudo('<!doctype html><html lang="gl"><body></body></html>','tribeca-estudo-327:'+JSON.stringify(h)),exam?'exam-qa':m);
    };
    window.openQA329();
  });
  const doc=page.frameLocator('iframe'),w=doc.locator('#writing');
  await expect(doc.locator('figure')).toContainText('Segundo paso');
  expect(await doc.locator('#main').evaluate(el=>el.clientWidth)).toBeLessThanOrEqual(790);
  await doc.locator('#compare').click();
  await expect(doc.locator('#warn')).not.toBeEmpty();
  await w.fill('Texto <em>propio</em>');
  await doc.locator('#compare').click();
  await expect(doc.locator('.review')).toContainText('Modelo <sen código>');
  await doc.locator('#next').click();
  await doc.locator('select').selectOption({label:'Un'});
  await doc.locator('[data-judge]').click();
  await expect(doc.locator('.retry')).toBeVisible();
  await doc.locator('select').selectOption({label:'Dous'});
  await doc.locator('[data-judge]').click();
  await expect(doc.locator('.right')).toBeVisible();
  await doc.locator('#zoom').click();
  expect(await doc.locator('html').evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThan(2);
  await expect.poll(()=>page.evaluate(()=>window.TribecaAuth.data.resourceProgress[0]?.state.bridge.activity.run.at)).toBe(1);
  await expect.poll(()=>page.evaluate(()=>window.TribecaAuth.data.resourceProgress[0]?.completed)).toBe(true);
  await page.evaluate(()=>window.openQA329());
  await expect(doc.locator('body')).toHaveClass(/big/);
  await doc.locator('#prev').click();
  await expect(w).toHaveValue('Texto <em>propio</em>');
  await page.evaluate(()=>window.openQA329(true));
  await doc.locator('[data-option="1"]').click();
  await w.fill('Texto B');
  await expect(doc.locator('.review')).toHaveCount(0);
  await doc.locator('#next').click();
  await doc.locator('#q0').selectOption({label:'Dous'});
  await doc.locator('#next').click();
  await doc.locator('#submit').click();
  await expect(doc.locator('.review')).toContainText('Segundo modelo');
  await expect(w).toHaveValue('Texto B');
  await expect(w).not.toBeEditable();
  await expect.poll(()=>page.evaluate(()=>window.TribecaAuth.data.resourceProgress.find(v=>v.material_id==='exam-qa')?.completed)).toBe(true);
  expect(errors).toEqual([]);
});


// Auditoría visual de la versión candidata. Sin sesión, con datos ficticios y solo en el servidor local de CI.
test('Recorridos de estudio y seguimiento con datos de demostración',async({page,baseURL},testInfo)=>{
  test.skip(process.env.TRIBECA_QA_SCREENSHOTS!=='1'||!baseURL||new URL(baseURL).hostname!=='127.0.0.1','Solo en candidato local');
  await page.route(/\/rest\/v1\//,r=>r.abort());
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(()=>{
    const s=window.TribecaAuth,d=s.data;
    if(s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Se requiere una cuenta artificial sin conexión');
    s.profile.preferred_name='Álex';
    s.profile.full_name='Álex Demo';
    d.materials[0].title='Fracciones equivalentes';
    d.materials[1].title='Suma y resta de fracciones';
    d.classUnits[0].title='Unidad 1 · Fracciones';
    for(const [i,name] of ['Lingua Galega','Inglés','Ciencias Sociales'].entries()){
      const sub={...d.classSubjects[0],id:'95000000-0000-4000-8000-00000000001'+i,subject:name,sort_order:i+2};
      const u={...d.classUnits[0],id:'95000000-0000-4000-8000-00000000002'+i,class_subject_id:sub.id,title:['Verbos','Past simple','La Tierra'][i]};
      d.classSubjects.push(sub); d.classUnits.push(u);
      d.materials.push({...d.materials[0],id:'95000000-0000-4000-8000-00000000003'+i,subject:name,class_subject_id:sub.id,class_unit_id:u.id,unit_title:u.title,title:['Conxugación','Irregular verbs','El relieve'][i]});
    }
    d.resourceProgress=[{user_id:s.profile.id,material_id:d.materials[1].id,completed:false,progress_percent:40,updated_at:new Date().toISOString(),last_seen_at:new Date().toISOString()}];
    window.openTool('home');
  });
  const changeTheme333=async dark=>{
    await page.locator('#ta289-theme').dispatchEvent('click');
    await expect(page.locator('body')).toHaveAttribute('data-theme',dark?'dark':'light');
    await expect(page.locator('html')).toHaveAttribute('data-theme',dark?'dark':'light');
  };
  const snapshot=async(label,selector)=>{
    await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'})});
    if(selector)await page.locator(selector).first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await page.waitForTimeout(380);
    const m=await page.evaluate(()=>{
      if(location.hostname!=='127.0.0.1'||window.TribecaAuth.session||window.TribecaAuth.profile.username!=='tribeca_qa_alumno')throw Error('Sin contexto sintético');
      const root=document.documentElement;
      const controls=[...document.querySelectorAll('button,a[href],input,select,summary,textarea')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>e.getBoundingClientRect()).filter(r=>r.width>1&&r.height>1&&r.x<innerWidth&&r.right>0&&r.top<innerHeight&&r.bottom>0);
      const rect=sel=>Math.round(document.querySelector(sel)?.getBoundingClientRect().y??-999);
      return {viewport:[innerWidth,innerHeight],height:root.scrollHeight,overflow:root.scrollWidth-root.clientWidth,controls:controls.length,below44:controls.filter(r=>Math.min(r.width,r.height)<43.9).length,below24:controls.filter(r=>Math.min(r.width,r.height)<23.9).length,rings:document.querySelectorAll('.ta311rings > *').length,firstGraph:rect('.ta330bar'),topRings:rect('.ta311rings'),topKpi:rect('.ta310kpi'),unitsRequired:document.querySelector('[name="units"]')?.required};
    });
    expect.soft(m.overflow,'Sin desplazamiento del documento').toBeLessThanOrEqual(2);
    if(/^(01b|01c|04b|04c|05)/.test(label)){
      const sample=await page.evaluate(()=>{
        const luminance=rgb=>{
          const [r,g,b]=rgb.slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
          return 0.2126*r+0.7152*g+0.0722*b;
        };
        const components=color=>color.match(/[0-9.]+/g).map(Number);
        const ratio=el=>{
          const fg=luminance(components(getComputedStyle(el).color));
          let layer=el;
          while(layer){
            const color=components(getComputedStyle(layer).backgroundColor);
            if(color.length===3||color[3]===1){
              const bg=luminance(color);
              return (Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
            }
            layer=layer.parentElement;
          }
          return null;
        };
        const headers='#inicio :is(.ta275-student-welcome h1,.ta267-workspace .ta-index-title,.ta283-greeting h1,.ta283-home .ta331-start h2,.ta283-home .ta-agenda h2,.ta310top h2,.ta330learning .ta333compare h3)';
        return [...document.querySelectorAll(headers)].filter(e=>e.getBoundingClientRect().width>1).map(e=>[e.textContent.trim().slice(0,30),ratio(e)]);
      });
      expect.soft(sample.length,'Títulos medidos').toBeGreaterThan(0);
      m.headings=sample.length;
      m.minContrast=Number(Math.min(...sample.map(r=>r[1])).toFixed(2));
      expect.soft(sample.filter(([,v])=>v==null||v<4.5),'Contraste en '+label).toEqual([]);
    }
    console.log('RESUMEN-UX '+testInfo.project.name+' '+label+' '+JSON.stringify(m));
    await page.screenshot({path:testInfo.outputPath(label,'teacher-classroom.png'),scale:'css',animations:'disabled'});
  };
  await snapshot('01-inicio');
  await page.evaluate(()=>{
    const d=window.TribecaAuth.data;
    const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
    d.events=[{date:day,id:'qa333-exam',title:'Inglés',type:'exam',event_type:'exam',exam_units:['3'],scope:'all'}];
    d.resourceProgress[0].state={bridge:{activity:{studyBook329:true,exam:true,submitted:false,run:{submitted:false},examDraft:{answered:2,total:4}},activityPercent:0}};
    const last={...d.classSubjects[0],id:'95000000-0000-4000-8000-000000000075',subject:'Educación Plástica',sort_order:7};
    d.classSubjects.push(last);
    window.openTool('home');
  });
  const primary=page.locator('.ta331-student-tools');
  await expect(primary.locator('[data-t16-tool="newDate"]')).toBeVisible();
  await expect(primary.locator('.ta331-exam')).toContainText('Inglés');
  await expect(page.locator('.ta331-resume')).toContainText('Sin entregar');
  const search333=page.locator('[data-find333]');
  await search333.fill('matematicas');
  await expect(page.locator('.ta-index-open:visible')).toHaveCount(1);
  await page.locator('[data-clear333]').click();
  await expect(page.locator('.ta-index-open:visible')).toHaveCount(5);
  await snapshot('01b-examen-hoy');
  await changeTheme333(true);
  await snapshot('01c-noche');
  await changeTheme333(false);
  await page.evaluate(ids=>window.TribecaRenderInlineSection('classSubjectDetail',{classId:ids.classId,classSubjectId:ids.subjectId,subject:'Matemáticas'}),QA_IDS);
  await snapshot('02-materia');
  await page.evaluate(ids=>{
    const st=window.TribecaAuth;
    st.data.resourceProgress[0].state={bridge:{activity:{studyBook329:true,exam:true,submitted:false,run:{submitted:false},examDraft:{answered:2,total:4}},activityPercent:0}};
    window.TribecaRenderInlineSection('classSubjectDetail',{classId:ids.classId,classSubjectId:ids.subjectId,subject:'Matemáticas'});
  },QA_IDS);
  await snapshot('02b-borrador');
  await expect(page.locator('#inicio')).toContainText('2/4 respondidas');
  await page.evaluate(()=>{
    const st=window.TribecaAuth;
    st.ta282={id:st.profile.id,filter:'all',classId:'',compose:'exam',editing:'',loaded:true,loading:false,error:'',saving:false,draft:null};
    window.TribecaRenderInlineSection('newDate',{});
  });
  await expect(page.locator('[name="units"]').first()).toHaveAttribute('required',/.*/);
  await snapshot('03-examen',await page.locator('[name="units"]').count()?'[name="units"]':null);
  await page.evaluate(()=>{
    const st=window.TribecaAuth,d=st.data;
    d.students=['Álex Demo','Cris Demo','Noa Demo','Dani Demo'].map((full_name,i)=>({...st.profile,full_name,preferred_name:full_name.split(' ')[0],id:i?'95000000-0000-4000-8000-00000000004'+i:st.profile.id}));
    st.profile={...st.profile,role:'teacher',full_name:'Docente Demo',preferred_name:'Docente',id:'95000000-0000-4000-8000-000000000099'};
    document.body.classList.add('is-teacher');
    window.openTool('home');
  });
  await snapshot('04-docente');
  await page.evaluate(()=>{
    const d=window.TribecaAuth.data;
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
    const weekday=(new Date(today+'T12:00Z').getUTCDay()+6)%7+1;
    d.schedules=d.students.map((st,i)=>({user_id:st.id,weekday,start_time:i<3?'10:00':'11:00',end_time:i<3?'11:00':'12:00',class_type:i<3?'group':'individual',active:true}));
    window.openTool('home');
  });
  await snapshot('04b-agenda');
  const home=page.locator('#inicio .ta283-home');
  await expect(home.locator('.ta283-overview,.ta333-metric,[data-jump333]')).toHaveCount(0);
  await expect(home.locator('.ta331-start button')).toHaveCount(3);
  for(const key of ['day','events','classes']){
    await expect(home.locator('.ta-agenda .ta283-'+key+' h2').first()).toBeVisible();
  }
  await changeTheme333(true);
  await snapshot('04c-noche');
  await changeTheme333(false);
  await page.evaluate(()=>{
    const st=window.TribecaAuth,d=st.data;
    const tables={teacher_activity_log:[],exam_attempts:[],tribeca_study_intervals:[]};
    for(let i=0;i<5;i++){
      const ts=i===2?new Date(new Date(Date.now()-i*86400000).toISOString().slice(0,10)+'T12:00Z').valueOf():Date.now()-i*86400000-300000;
      const date=new Date(ts).toISOString();
      const p=d.students[i%3],mat=d.materials[i%2];
      const row={id:'demo-'+i,user_id:p.id,material_id:mat.id,title:mat.title,subject:mat.subject,created_at:date};
      tables.teacher_activity_log.push({...row,actor_id:p.id,action_type:'resource_open',details:{material_id:mat.id}});
      tables.exam_attempts.push({...row,score:[8,5,7,9,6][i],max_score:10,completed_at:date,correction:{},answers:[]});
      tables.tribeca_study_intervals.push({...row,session_id:'demo-'+i,started_at:new Date(ts-30000-i*5000).toISOString(),ended_at:date,checks:i===2?[{k:'1-1',status:'wrong',at:ts-23000},{k:'1-1',status:'ok',at:ts-21000}]:i===1?[{k:'1-1',status:'wrong',at:ts-13000},{k:'1-1',status:'wrong',at:ts-8000},{k:'1-1',status:'wrong',at:ts-1000}]:[{k:'1-1',status:i%3===1?'wrong':'ok',at:ts-5000}]});
    }
    st.client={from(t){const query=new Proxy({},{get:(_,key)=>key==='then'?ok=>ok({data:tables[t]||[],error:null}):()=>query});return query}};
    window.TribecaRenderInlineSection('activityAnalytics',{});
  });
  await expect(page.locator('.ta310kpi').first()).toBeVisible();
  await snapshot('05-seguimiento');
  await changeTheme333(true);
  await snapshot('05c-noche');
  await changeTheme333(false);
  await expect(page.locator('.ta330intro')).toContainText('2 pendientes');
  await expect(page.locator('.ta333ratio').first()).toContainText('2 / 5');
  await expect(page.locator('[data-range333]')).toHaveValue('7');
  await expect(page.locator('.ta330learning')).toContainText('Volver a comprobar otro día (1)');
  if(page.viewportSize().width<=760){
    const summary=page.locator('.ta330filters > summary');
    await expect(summary).toContainText('Filtros');
    await summary.click();
    await expect(page.locator('.ta310tools [data-f="from"]')).toBeVisible();
    await page.locator('.ta310tools [data-f="person"]').selectOption({label:'Cris Demo'});
    await expect(summary).toContainText('Cris Demo');
    await page.locator('.ta310tools [data-f="person"]').selectOption({index:0});
    await expect(summary).not.toContainText('Cris Demo');
    await summary.click();
    await expect(page.locator('.ta310tools [data-f="from"]')).not.toBeVisible();
  }
  await page.locator('.ta330charts > summary').click();
  await snapshot('06-graficas','.ta311rings');
  await page.locator('.ta330charts > summary').click();
  await page.locator('.ta330learning details').first().locator('summary').click();
  await snapshot('06b-pendientes','.ta330learning details[open]');
  const jump333=page.locator('.ta330learning details[open] [data-person333]').first();
  const id333=await jump333.getAttribute('data-person333');
  await jump333.click();
  await expect(page.locator('[data-ta279-student="'+id333+'"]')).toHaveAttribute('aria-pressed','true');
  await snapshot('07-detalle');
  await page.setViewportSize({width:320,height:680});
  await page.emulateMedia({reducedMotion:'reduce'});
  await snapshot('08-estrecha');
  // Misma cuenta y mismas respuestas en memoria. Comprobar ambos sentidos a 320 px.
  {
    const switchTo = async tab => {
      const button = page.locator('[data-310tab="'+tab+'"]').first();
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed','true');
    };
    const field = key => page.locator('.ta310tools [data-f="'+key+'"]');
    const period = page.locator('[data-ta279-change="period"]');
    const material = page.locator('[data-ta279-change="subject"]');
    const sessions = async () => {
      await switchTo('sessions');
      await expect(page.locator('.ta310kpi').first()).toBeVisible();
      // La vista de escritorio puede haber conservado la barra sin plegar al redimensionar.
      const collapsed = page.locator('.ta330filters:not([open]) > summary');
      if(await collapsed.count()) await collapsed.click();
      await expect(field('from')).toBeVisible();
    };
    await expect.poll(() => page.evaluate(() => {
      const s=window.TribecaAuth.ta279;
      return !!(s?.loaded && !s.loading && s.data?.attempts?.length);
    })).toBe(true);
    // El intento de Cris es de ayer salvo cerca de medianoche en Madrid.
    const {person,subject,from} = await page.evaluate(() => {
      const st=window.TribecaAuth;
      const person=st.data.students.find(p=>p.full_name==='Cris Demo').id;
      const attempt=st.ta279.data.attempts.filter(a=>a.user_id===person)
        .sort((a,b)=>Date.parse(b.completed_at)-Date.parse(a.completed_at))[0];
      const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'});
      return {person,subject:attempt.subject,from:date.format(new Date(attempt.completed_at))};
    });
    await sessions();
    const to = await field('to').inputValue();
    await field('from').fill(from);
    await expect(page.locator('.ta310kpi').first()).toBeVisible();
    await field('group').selectOption({index:1});
    const group = await field('group').inputValue();
    expect(group).toBeTruthy();
    await field('person').selectOption(person);
    await field('subject').selectOption(subject);
    const checkSessions = async start => {
      await expect(field('person')).toHaveValue(person);
      await expect(field('group')).toHaveValue(group);
      await expect(field('subject')).toHaveValue(subject);
      await expect(field('from')).toHaveValue(start);
      await expect(field('to')).toHaveValue(to);
    };
    const checkDetail = async expected => {
      await expect(period).toHaveValue(expected);
      await expect(page.locator('[data-ta279-student="'+person+'"]')).toHaveAttribute('aria-pressed','true');
      await expect(material).toHaveValue(subject);
      await expect(page.locator('[data-ta279-change="group"]')).not.toHaveValue('');
    };
    await checkSessions(from);
    await switchTo('detail');
    await checkDetail('range');
    await sessions();
    await checkSessions(from);
    await switchTo('detail');
    await checkDetail('range');
    await period.selectOption('30');
    await checkDetail('30');
    await sessions();
    const start30 = new Date(Date.parse(to+'T12:00Z')-29*86400000).toISOString().slice(0,10);
    await checkSessions(start30);
    await expect(page.locator('[data-range333]')).toHaveValue('30');
    await page.locator('[data-range333]').selectOption('7');
    await checkSessions(new Date(Date.parse(to+'T12:00Z')-6*86400000).toISOString().slice(0,10));
    await page.locator('[data-reset333]').click();
    await expect(field('person')).toHaveValue('');
  }

});


test('Filosofía · secuencia completa, índice, corrección local y recuperación',async({page,baseURL},testInfo)=>{
  test.skip(!baseURL||new URL(baseURL).hostname!=='127.0.0.1','Solo servidor de pruebas local');
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100%;height:100dvh;border:0}</style><iframe title="Lectura" sandbox="allow-scripts"></iframe>');
  await page.addScriptTag({path:'tribeca-estudio.js'});
  await page.addScriptTag({path:'resource-progress.js'});
  await page.evaluate(()=>{
    const f=document.querySelector('iframe');
    f.dataset.tribecaProgressMaterial='lectura-demo';
    const rows=new Map();
    const st=window.TribecaAuth={profile:{id:'lectora-demo',role:'student'},data:{resourceProgress:[]}};
    st.client={from(){let row;return {insert(v){row=v;return this},update(v){row=v;return this},eq(){return this},select(){return this},async single(){rows.set(row.material_id,row);return {data:row}},maybeSingle(){return this.single()}}}};
    const pages=['As preguntas da filosofía','A razón e a experiencia','Un argumento propio','Vocabulario'].map((heading,i)=>({heading,body:'Unha afirmación precisa razóns. Ao ler un argumento, distingue o que se intenta demostrar das razóns que se ofrecen para sostelo.',aside:'Todos os cisnes que observei eran brancos. Chega esta observación para afirmar que todos o son?',ask:'Que terías que comprobar para poñer a proba a afirmación?',model:'Abondaría un cisne doutra cor para refutar unha afirmación universal.',check:['Distingue observación e conclusión.']}));
    const h={kind:'filosofia',title:'Tema de proba · Secuencia didáctica',exam:false,pages};
    window.openRead331=()=>{f.srcdoc=window.TribecaProgress.injectBridgeIntoHtml(window.TribecaEstudo('<html></html>','tribeca-estudo-327:'+JSON.stringify(h)),'lectura-demo')};
    window.openRead331();
  });
  const doc=page.frameLocator('iframe'),main=doc.locator('#main');
  await expect(doc.locator('textarea')).toHaveCount(4);
  await expect(doc.locator('#next')).toHaveCount(0);
  await expect(doc.locator('#heading-3')).toBeVisible();
  expect(await main.evaluate(e=>Array.from(e.querySelectorAll('h2')).every((n,i,l)=>!i||n.offsetTop>l[i-1].offsetTop))).toBe(true);
  if(process.env.TRIBECA_QA_SCREENSHOTS==='1')await page.screenshot({path:testInfo.outputPath('10-lectura','teacher-classroom.png'),scale:'css'});
  await doc.locator('#writing-0').fill('Primeira resposta');
  await doc.locator('#compare-0').click();
  await expect(doc.locator('[data-chapter="0"] .review')).toBeVisible();
  await doc.locator('#menu summary').click();
  await doc.locator('#index [data-go="2"]').click();
  await doc.locator('#writing-2').fill('Segunda resposta');
  await expect(doc.locator('#writing-0')).toHaveValue('Primeira resposta');
  await doc.locator('#zoom').click();
  expect(await doc.locator('html').evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThan(2);
  await doc.locator('#heading-2').evaluate(x=>x.scrollIntoView({block:'start'}));
  await expect.poll(()=>page.evaluate(()=>window.TribecaAuth.data.resourceProgress[0]?.state.bridge.activity.run.location331?.section)).toBe(2);
  await page.evaluate(async()=>{await window.TribecaProgress.flushAll();document.querySelector('iframe').srcdoc='<html></html>'});
  await expect(doc.locator('textarea')).toHaveCount(0);
  await page.evaluate(()=>window.openRead331());
  await expect(doc.locator('#writing-2')).toHaveValue('Segunda resposta');
  await expect(doc.locator('#writing-0')).toHaveValue('Primeira resposta');
  await expect(doc.locator('[data-chapter="0"] .review')).toBeVisible();
  await expect(doc.locator('#menu #index [data-go="2"]')).toHaveAttribute('aria-current','location');
  await expect.poll(()=>main.evaluate(el=>el.ownerDocument.defaultView.scrollY)).toBeGreaterThan(0);
  await doc.locator('#writing-2').fill('Revisión');
  await expect(doc.locator('#writing-0')).toHaveValue('Primeira resposta');
  expect(errors).toEqual([]);
});


// Anexar a tests/teacher-classroom.spec.mjs. Sin cuentas ni escrituras.
test('El acceso y la navegación siguen disponibles si se pierde el tema',async({page,baseURL})=>{
  test.skip(!baseURL||new URL(baseURL).hostname!=='127.0.0.1','Solo servidor de pruebas local');
  let failed=false;
  await page.route(/\/rest\/v1\//,route=>route.abort());
  await page.route(/\/tribeca-varsity-minimal-v274\.css(?:\?|$)/,route=>{failed=true;return route.abort()});
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  expect(failed).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-tribeca-basic','');
  await expect(page.locator('#inicio')).toBeHidden();
  await installAnonymousSyntheticStudent(page);
  await expect(page.locator('#inicio')).toBeVisible();
  const narrow=await page.evaluate(()=>matchMedia('(max-width:900px)').matches);
  if(narrow)await page.locator('#ta276-toggle').click();
  await expect(page.locator('#ta276-nav [data-ta276-route="home"]')).toBeVisible();
  if(narrow){
    await page.locator('#ta276-close').click();
    await expect(page.locator('#ta276-sidebar')).toBeHidden();
  }
});


// El ensayo solo opera sobre la copia local de CI. No se inicia sesión ni se guardan capturas.
test('Inicio · retomar, pedir ejercicios, preparar, corregir y previsualizar sin cambiar de identidad',async({page,baseURL})=>{
  test.skip(!baseURL||new URL(baseURL).hostname!=='127.0.0.1','Solo servidor local de pruebas');
  await page.route(/\/rest\/v1\//,r=>r.abort());
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  const home=()=>page.evaluate(()=>window.openTool('home'));
  const studentId=await page.evaluate(ids=>{
    const s=window.TribecaAuth,d=s.data;
    if(location.hostname!=='127.0.0.1'||s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Sesión de prueba no disponible');
    s.profile.full_name='Álex Demo';s.profile.preferred_name='Álex';
    d.resourceProgress=[{user_id:s.profile.id,material_id:ids.interactiveId,completed:false,updated_at:new Date().toISOString(),
      state:{bridge:{activity:{studyBook329:true,exam:true,submitted:false,run:{submitted:false},examDraft:{answered:2,total:4}},activityPercent:0}}}];
    window.openTool('home');
    return s.profile.id;
  },QA_IDS);
  const resume=page.locator('.ta331-resume [data-t33-open-mat]');
  await expect(resume).toHaveAttribute('data-t33-open-mat',QA_IDS.interactiveId);
  await expect(resume).toContainText('2/4');
  await expect(page.locator('.ta331-start')).toHaveCount(0);
  await page.locator('.ta331-student-tools [data-t16-tool="requestHelp"]').click();
  await expect(page.locator('[data-ta294-form="request"]')).toBeVisible();
  if(await page.locator('#ta276-mobile-bar').isVisible()){
    await expect(page.locator('.ta333-return')).toBeVisible();
    await page.locator('.ta276-mobile-brand').click();
    await expect(page.locator('.ta333-return')).toBeHidden();
  }else await home();
  await resume.click();
  const viewer=page.locator('#ta267MaterialViewer');
  await expect(viewer).toBeVisible();
  await expect(viewer).toHaveAttribute('data-material-id',QA_IDS.interactiveId);
  await viewer.locator('[data-ta267-viewer-close]').click();
  await expect(viewer).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>!window.TribecaAuth.ta267ViewerBackPending)).toBe(true);
  const teacherId=await page.evaluate(ids=>{
    const s=window.TribecaAuth,d=s.data;
    if(s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Solo se admite el perfil sintético');
    const original={...s.profile},second={...original,id:'95000000-0000-4000-8000-000000000046',full_name:'Cris Demo',preferred_name:'Cris'};
    d.students=[original,second];
    d.classStudents.push({class_id:ids.classId,user_id:second.id,active:true,id:'95000000-0000-4000-8000-000000000047'});
    s.profile={...original,id:'95000000-0000-4000-8000-000000000099',role:'teacher',full_name:'Docente Demo',preferred_name:'Docente'};
    document.body.classList.remove('is-student');document.body.classList.add('is-teacher');
    const now=Date.now()-10000,stamp=new Date(now).toISOString();
    const row={id:'submission-331',user_id:original.id,material_id:ids.materialId,title:'Práctica para revisar',subject:'Matemáticas',created_at:stamp};
    const tables={
      exam_attempts:[{...row,completed_at:stamp,max_score:10,score:0,correction:{manual_pending:true,objective_max:0},answers:[]}],
      tribeca_study_intervals:[{...row,session_id:'qa-331',started_at:new Date(now-30000).toISOString(),ended_at:stamp,checks:[{k:'0-0',status:'wrong',at:now-3500}]}]
    };
    s.client={from(t){const query=new Proxy({},{get:(_,key)=>key==='then'?ok=>ok({data:tables[t]||[],error:null}):()=>query});return query}};
    window.openTool('home');
    return s.profile.id;
  },QA_IDS);
  await expect(page.locator('.ta331-resume')).toHaveCount(0);
  await page.locator('[data-ta331-analytics="sessions"]').click();
  await expect(page.locator('.ta330intro')).toContainText('1 pendiente');
  await home();
  await page.locator('[data-ta331-analytics="pending"]').click();
  await expect(page.locator('.ta279-head')).toBeVisible();
  await expect(page.locator('[data-ta279-change="status"]')).toHaveValue('pending');
  await expect(page.locator('[data-ta279-change="period"]')).toHaveValue('all');
  await expect(page.locator('.ta279-task[open] .ta279-attempt > summary').first()).toContainText('Pendiente de valoración docente');
  await expect(page.locator('[data-ta279-student]')).toHaveCount(1);
  await home();
  await page.locator('[data-ta331-request]').click();
  await expect(page.locator('.resourceRequests-inline .ta294-tabs [data-id="requests"]')).toHaveAttribute('aria-pressed','true');
  await home();
  await page.locator('.ta283-class[data-t90-open-class-button="'+QA_IDS.classId+'"]').click();
  const selection=page.locator('[data-preview331]').first();
  await expect(selection).toBeVisible();
  await selection.selectOption({value:studentId});
  await expect(selection).toHaveValue(studentId);
  expect(await page.evaluate(()=>window.TribecaAuth.profile.id)).toBe(teacherId);
  await selection.selectOption({value:''});
  await expect(selection).toHaveValue('');
  expect(await page.evaluate(()=>window.TribecaAuth.profile.role)).toBe('teacher');
});

test('Atrás recoge la última edición y Adelante reabre solo el visor',async({page,baseURL})=>{
  test.skip(!baseURL||new URL(baseURL).hostname!=='127.0.0.1','Solo servidor de pruebas local');
  await page.route(/\/rest\/v1\//,r=>r.abort());
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(ids=>{
    const s=window.TribecaAuth;
    if(s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Solo prueba local');
    window.TribecaRenderInlineSection('classSubjectDetail',{classId:ids.classId,classSubjectId:ids.subjectId,subject:'Matemáticas'});
    const finish=window.TribecaProgress.finishFrame;
    window.qaCloseCount=0;
    window.TribecaProgress.finishFrame=async scope=>{await finish(scope);window.qaCloseCount++};
  },QA_IDS);
  const viewer=page.locator('#ta267MaterialViewer');
  const row=page.locator('.ta268-studio [data-ta268-id="'+QA_IDS.interactiveId+'"]');
  await row.click();
  await expect(viewer.frameLocator('iframe[title="Recurso interactivo"]').locator('#qa-interactive-proof')).toBeVisible();
  await page.evaluate(()=>history.back());
  await expect(viewer).toHaveCount(0);
  await expect(row).toBeVisible();
  expect(await page.evaluate(()=>window.qaCloseCount)).toBe(1);
  await page.evaluate(()=>history.forward());
  await expect(viewer).toHaveAttribute('data-material-id',QA_IDS.interactiveId);
  await viewer.locator('[data-ta267-viewer-close]').click();
  await expect(viewer).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>!window.TribecaAuth.ta267ViewerBackPending)).toBe(true);
  await expect(row).toBeVisible();
  expect(await page.evaluate(()=>window.qaCloseCount)).toBe(2);
});

test('Catálogo y visor · conservar el simulacro sin entregarlo al cerrar y al volver atrás', async ({page, baseURL})=>{
  test.skip(!baseURL || new URL(baseURL).hostname!=='127.0.0.1','Solo servidor de pruebas local');
  const origin=new URL(baseURL).origin;
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin || url.pathname.includes('/rest/v1/'))return route.abort();
    if(url.pathname.endsWith('/seeded-auth-bootstrap.js'))return route.fulfill({
      contentType:'application/javascript',
      body:'window.tribecaCreateAuthClient=async()=>({rpc:async()=>({data:null,error:null}),auth:{getSession:async()=>({data:{session:null}}),signInWithPassword:async()=>{throw Error("Prueba local")}}})'
    });
    return route.continue();
  });
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(ids=>{
    const s=window.TribecaAuth;
    if(s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Solo prueba local');
    Object.assign(s.data.materials.find(m=>m.id===ids.interactiveId),{
      material_type:'exam',title:'Ensayo de fracciones',body:'',
      embed_code:'tribeca-exam-json::'+JSON.stringify({
        type:'tribeca-exam',title:'Ensayo de fracciones',questions:[
          {type:'short_text',prompt:'Suma 1/2 y 1/4.',acceptedAnswers:['3/4']},
          {type:'short_text',prompt:'Suma 1/3 y 1/3.',acceptedAnswers:['2/3']}
        ]
      })
    });
    Object.assign(s.data.materials.find(m=>m.id===ids.materialId),{
      title:'Guía de fracciones',body:'',attachments:[{
        name:'Guía de fracciones.pdf',type:'application/pdf',url:new URL('./guia-qa-332.pdf',location.href).href
      }]
    });
    const qa=window.qaNative332={saved:null,attempts:0};
    s.client={from(table){
      if(table!=='student_resource_progress'){
        const q=new Proxy({},{get:(_,key)=>key==='then'?ok=>ok({data:[],error:null}):()=>{
          if(table==='exam_attempts' && key==='insert')qa.attempts++;
          return q;
        }});
        return q;
      }
      const filters={};
      let op='read',row;
      const run=async()=>{
        if(op==='read')return {data:filters.material_id===ids.interactiveId?structuredClone(qa.saved):null};
        if(op==='insert' && qa.saved)return {error:{code:'23505'}};
        if(op==='update' && (!qa.saved||filters.updated_at!==qa.saved.updated_at))return {data:null};
        if(row.user_id!==s.profile.id||row.material_id!==ids.interactiveId)throw Error('Fila ajena al ensayo');
        qa.saved=structuredClone(row);
        return {data:structuredClone(row)};
      };
      return {eq(k,v){filters[k]=v;return this},select(){return this},
        insert(v){op='insert';row=v;return this},update(v){op='update';row=v;return this},
        single:run,maybeSingle:run};
    }};
    window.TribecaRenderInlineSection('classSubjectDetail',{classId:ids.classId,classSubjectId:ids.subjectId,subject:'Matemáticas'});
  },QA_IDS);
  const viewer=page.locator('#ta267MaterialViewer');
  const row=id=>page.locator('.ta268-studio [data-ta268-id="'+id+'"]');
  const exam=row(QA_IDS.interactiveId);
  const field=i=>viewer.locator('.native-exam-block input[name="q'+i+'"]');
  const close=()=>viewer.locator('[data-ta267-viewer-close]').click();
  async function checkExit(){
    await expect(viewer).toHaveCount(0);
    await expect.poll(()=>page.evaluate(()=>!window.TribecaAuth.ta267ViewerBackPending)).toBe(true);
    await expect(exam).toBeVisible();
  }
  async function checkDraft(values){
    await checkExit();
    await expect.poll(()=>page.evaluate(()=>{
      const {saved,attempts}=window.qaNative332;
      return {kind:saved?.state?.kind,completed:saved?.completed,attempts,
        values:[0,1].map(i=>saved?.state?.dom?.controls?.find(c=>c.key==='name:q'+i)?.value)};
    })).toEqual({kind:'native-exam',completed:false,attempts:0,values});
    await expect(exam).toContainText('En curso · Borrador');
    await expect(exam).not.toContainText('Sin avance verificable');
  }
  await exam.click();
  await field(0).fill('3/4');
  await close();
  await checkDraft(['3/4','']);
  await row(QA_IDS.materialId).click();
  const pdf=viewer.locator('.attachment-list a.attachment-pill').first();
  await expect(pdf).toHaveAttribute('href',/guia-qa-332[.]pdf$/);
  await expect(pdf).toHaveAttribute('target','_blank');
  await expect(pdf).toHaveAttribute('rel',/noopener/);
  await expect(field(0)).toHaveCount(0);
  await close();
  await checkDraft(['3/4','']);
  await exam.click();
  await expect(field(0)).toHaveValue('3/4');
  await expect(field(1)).toHaveValue('');
  await field(1).fill('2/3');
  await page.evaluate(()=>history.back());
  await checkDraft(['3/4','2/3']);
  await exam.click();
  await expect(field(0)).toHaveValue('3/4');
  await expect(field(1)).toHaveValue('2/3');
  await close();
  await checkDraft(['3/4','2/3']);
});

test('Lectura guiada · un desplazamiento, información sin reiniciar y PDF independiente', async ({page, baseURL})=>{
  test.skip(!baseURL || new URL(baseURL).hostname!=='127.0.0.1','Solo servidor de pruebas local');
  const origin=new URL(baseURL).origin;
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin || url.pathname.includes('/rest/v1/'))return route.abort();
    if(url.pathname.endsWith('/seeded-auth-bootstrap.js'))return route.fulfill({
      contentType:'application/javascript',
      body:'window.tribecaCreateAuthClient=async()=>({rpc:async()=>({data:null,error:null}),auth:{getSession:async()=>({data:{session:null}}),signInWithPassword:async()=>{throw Error("Prueba local")}}})'
    });
    return route.continue();
  });
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(ids=>{
    const s=window.TribecaAuth;
    if(s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Solo prueba local');
    const subject='Historia da Filosofía';
    s.data.classSubjects.find(x=>x.id===ids.subjectId).subject=subject;
    const pages=['As preguntas da filosofía','A razón e a experiencia','Un argumento propio','Vocabulario'].map(heading=>({
      heading,body:'Ao ler un argumento, distingue a conclusión das razóns que a sosteñen.',
      aside:'Todos os cisnes que observei eran brancos.',
      ask:'Que podería refutar a afirmación de que todos os cisnes son brancos?',
      model:'Abondaría un cisne doutra cor.',check:['Distingue observación e conclusión.']
    }));
    const lesson={kind:'filosofia',title:'Tema de proba · Secuencia didáctica',exam:false,pages};
    Object.assign(s.data.materials.find(m=>m.id===ids.interactiveId),{
      subject,material_type:'presentation',title:'Secuencia didáctica',body:'Compara os argumentos antes de responder.',
      embed_url:'',embed_code:window.TribecaEstudo('<html></html>','tribeca-estudo-327:'+JSON.stringify(lesson))
    });
    // PDF de una página en blanco, con tabla de referencias y sin cargar ningún archivo.
    let pdf='%PDF-1.4\n',xref='xref\n0 4\n0000000000 65535 f \n';
    ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Resources << >> >>'].forEach((obj,i)=>{
      xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';
      pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';
    });
    pdf+=xref+'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
    Object.assign(s.data.materials.find(m=>m.id===ids.materialId),{
      subject,material_type:'exam',title:'Ficha de argumentos',body:'',embed_url:'',embed_code:'',
      attachments:[{name:'argumentos.pdf',type:'application/pdf',url:'data:application/pdf;base64,'+btoa(pdf)}]
    });
    window.TribecaRenderInlineSection('classSubjectDetail',{classId:ids.classId,classSubjectId:ids.subjectId,subject});
  },QA_IDS);
  const row=id=>page.locator('.ta268-studio [data-ta268-id="'+id+'"]');
  const lesson=row(QA_IDS.interactiveId);
  await expect(lesson).toContainText('Secuencia didáctica');
  await expect(lesson).toContainText('Estudio guiado');
  await lesson.click();
  const viewer=page.locator('#ta267MaterialViewer');
  await expect(viewer).toHaveClass(/\bta332-reader\b/);
  const frame=viewer.locator('iframe[data-paper314]');
  await expect(frame).toHaveCount(1);
  await frame.evaluate(f=>{window.qaReader332=f});
  const doc=viewer.frameLocator('iframe[data-paper314]');
  const answer=doc.locator('#writing-0');
  await answer.fill('Un cisne negro.');
  async function checkLayout(){
    await expect.poll(()=>frame.evaluate(f=>{
      const body=f.closest('.ta267-viewer-body');
      const b=body.getBoundingClientRect(),r=f.getBoundingClientRect();
      return f===window.qaReader332 && r.height>=b.height*.9 && r.width>=b.width*.9 &&
        r.height>window.innerHeight*.55 && r.bottom<=window.innerHeight+2 &&
        body.scrollHeight<=body.clientHeight+1 && body.scrollWidth<=body.clientWidth+1;
    })).toBe(true);
    await expect(answer).toHaveValue('Un cisne negro.');
    expect(await doc.locator('html').evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  }
  for(const size of [{width:1152,height:824},{width:360,height:720}]){
    await page.setViewportSize(size);
    await checkLayout();
    const before=await doc.locator('html').evaluate(el=>el.scrollTop);
    await viewer.locator('button[data-info332]').click();
    const info=page.locator('dialog.ta332-info');
    await expect(info).toBeVisible();
    await expect(info).toContainText('Compara os argumentos antes de responder.');
    await info.locator('[data-close332]').click();
    await expect(info).toBeHidden();
    await checkLayout();
    expect(Math.abs(await doc.locator('html').evaluate(el=>el.scrollTop)-before)).toBeLessThan(3);
  }
  await viewer.locator('[data-ta267-viewer-close]').click();
  await expect(viewer).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>!window.TribecaAuth.ta267ViewerBackPending)).toBe(true);
  await row(QA_IDS.materialId).click();
  const pdf=viewer.locator('[data-pdf332]');
  await expect(pdf).toBeVisible();
  await expect(viewer.locator('.material-embed-missing-v198')).toHaveCount(0);
  await expect(pdf.locator('a[href^="blob:"]').first()).toBeVisible();
  await expect(pdf.locator('a[download]').first()).toBeVisible();
  await expect(viewer.locator('iframe[data-paper314]')).toHaveCount(0);
  await viewer.locator('[data-ta267-viewer-close]').click();
  await expect(viewer).toHaveCount(0);
});


// Anexar a tests/teacher-classroom.spec.mjs. Solo servidor de ensayo y cliente de acceso ficticio.
test('Carga inicial y entrada a la materia con cuenta sintética', async ({page,baseURL},testInfo)=>{
  test.skip(!baseURL||new URL(baseURL).hostname!=='127.0.0.1','Solo servidor de pruebas local');
  const origin=new URL(baseURL).origin;
  let bundle=0;
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.origin!==origin||u.pathname.includes('/rest/v1/'))return route.abort();
    if(u.pathname.endsWith('/supabase-auth.js'))bundle++;
    if(u.pathname.endsWith('/seeded-auth-bootstrap.js'))return route.fulfill({
      contentType:'application/javascript',
      body:'window.tribecaCreateAuthClient=async()=>({rpc:async()=>({data:null,error:null}),auth:{getSession:async()=>({data:{session:null}}),signInWithPassword:async()=>{throw Error("Prueba local")}}})'
    });
    return route.continue();
  });
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  const metric=await page.evaluate(()=>{
    const nav=performance.getEntriesByType('navigation')[0];
    const main=performance.getEntriesByType('resource').find(r=>new URL(r.name).pathname.endsWith('/supabase-auth.js'));
    return {inicioJS:main?Math.round(main.startTime):null,finJS:main?Math.round(main.responseEnd):null,DOM:nav?Math.round(nav.domContentLoadedEventEnd):null};
  });
  await installAnonymousSyntheticStudent(page);
  const subject=await page.evaluate(async ids=>{
    const s=window.TribecaAuth;
    if(s.session||s.client||s.profile?.username!=='tribeca_qa_alumno')throw Error('Solo prueba local');
    const start=performance.now();
    window.TribecaRenderInlineSection('classSubjectDetail',{classId:ids.classId,classSubjectId:ids.subjectId,subject:'Matemáticas'});
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    return Math.round(performance.now()-start);
  },QA_IDS);
  await expect(page.locator('.ta268-studio [data-ta268-id="'+QA_IDS.interactiveId+'"]')).toBeVisible();
  expect(bundle).toBe(1);
  console.log('CARGA-333 '+testInfo.project.name+' '+JSON.stringify({...metric,renderMateria:subject,solicitudesJSPrincipal:bundle}));
});
