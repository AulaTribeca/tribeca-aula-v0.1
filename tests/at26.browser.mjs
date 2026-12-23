import {test,expect} from '@playwright/test';
import {exam,source,read} from './at26-fixture.mjs';

// No credentials, real profiles or remote resources. Reuse the checkout's CSS in order.
const styles=[...read('index.html').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|<link rel="stylesheet" href="([^"?]+\.css)[^>]*>/gi)]
  .filter(m=>!m[0].includes('media="print"')).map(m=>m[2]?read(m[2]):m[1]).join('\n');

for(const notes of [false,true])test('Átomos e iones · '+(notes?'apuntes':'estándar'),async({page,isMobile})=>{
  await page.route('**/*',route=>route.abort());
  await page.route('https://at26.invalid/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
  await page.goto('https://at26.invalid/');
  await page.setContent(`<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
    <body class="font-default tribeca-preserve-v253${notes?' is-dark':''}">
    <dialog id="ta267MaterialViewer" class="ta267-viewer" aria-label="Simulacro"><header class="ta267-viewer-head"><h2>Física y Química</h2></header>
    <div class="ta267-viewer-body"><article class="ta267-viewer-content"></article></div></dialog></body></html>`);
  await page.addStyleTag({content:styles});
  await page.addScriptTag({content:read('resource-progress.js')});
  await page.addScriptTag({content:source});
  await page.evaluate(payload=>{
    window.showToast=()=>{};
    Object.assign(window.TribecaAuth,{profile:{id:'qa',role:'teacher'},data:{materials:[],examAttempts:[]}});
    document.querySelector('dialog').showModal();
    window.mountTest(payload,'demo');
  },exam(notes));
  const form=page.locator('form.at26'), first=form.locator('.exam-paper-section').first();
  const input=first.getByRole('textbox',{name:'Carga del ion óxido'});
  const check=first.getByRole('button',{name:/Comprobar ejercicio/});
  const paper=first.getByRole('button',{name:/Solucionario/});
  const report=first.getByRole('status');
  await expect(input).toBeVisible();
  await expect(report).toHaveAttribute('aria-live','polite');
  await expect(check).toHaveAttribute('aria-controls',await report.getAttribute('id'));
  await form.locator('summary').first().press('Enter');
  await form.getByRole('link',{name:'Partículas y carga'}).click();
  await expect(first.locator('h5')).toBeFocused();
  if(isMobile)await check.tap();else await check.press('Enter');
  await expect(report).toContainText('Pendiente');
  await input.focus();
  await input.pressSequentially('-2');
  await expect(input).toBeFocused();
  await expect(check).toHaveAttribute('aria-expanded','true');
  await expect(report).toContainText('a) Correcto');
  await first.getByRole('radio',{name:'Electrón'}).check();
  await expect(report).toContainText('b) Revisa');
  await first.getByRole('radio',{name:'Protón'}).check();
  await expect(report).toContainText('b) Correcto');
  await input.fill('');
  await expect(report).toContainText('a) Pendiente');
  await paper.click();
  await expect(paper).toHaveAttribute('aria-expanded','true');
  await input.fill('2-');
  await expect(report).toContainText('a) −2');
  await check.click();
  await expect(paper).toHaveAttribute('aria-expanded','false');
  await expect(report).toContainText('a) Correcto');
  for(const width of [page.viewportSize().width,320,390]){
    await page.setViewportSize({width,height:800});
    const issues=await form.evaluate(f=>{
      const failures=[];
      for(const el of [f,f.closest('.ta267-viewer-body'),...f.querySelectorAll('.exam-paper-section')]){
        if(el.scrollWidth>el.clientWidth+1)failures.push(el.className+' overflow '+el.scrollWidth+'/'+el.clientWidth);
      }
      for(const el of f.querySelectorAll('.at26row button,.at26row a,.at26idx summary,.at26idx a,.exam-options label,input[type=text]')){
        const box=el.getBoundingClientRect();
        if(box.height<44||box.width<44||box.left< -1||box.right>innerWidth+1)failures.push(el.tagName+' '+JSON.stringify(box));
      }
      return failures;
    });
    expect(issues).toEqual([]);
  }
  await first.getByRole('link',{name:'Índice'}).click();
  await expect(form.locator('summary').first()).toBeFocused();
  await form.locator('[data-t129-grade-exam]').click();
  await expect(report).toBeHidden();
  await expect(input).toBeDisabled();
  await expect(page.locator('.exam-score-card strong')).toHaveText('2.00/10');
});
