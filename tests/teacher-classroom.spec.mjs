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
    qa.client={from(){return {upsert(row){return {select(){return {single:async()=>({data:row})}}}}}}};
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
    console.log('RESUMEN-UX '+testInfo.project.name+' '+label+' '+JSON.stringify(m));
    await page.screenshot({path:testInfo.outputPath(label,'teacher-classroom.png'),scale:'css',animations:'disabled'});
  };
  await snapshot('01-inicio');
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
  await expect(page.locator('.ta330intro')).toContainText('2 pendientes');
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
  await page.locator('[data-310tab="detail"]').first().click();
  await snapshot('07-detalle');
  await page.setViewportSize({width:320,height:680});
  await page.emulateMedia({reducedMotion:'reduce'});
  await snapshot('08-estrecha');
});
