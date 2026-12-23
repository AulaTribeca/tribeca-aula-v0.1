import './at26.browser.mjs';
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import {
  QA_IDS, QA_CLASS_NAME, QA_SUBJECT_NAME, installAnonymousSyntheticStudent
} from './fixtures/browser-classroom.mjs';

// Tests sin credenciales ni acceso a datos de menores. Todo es memoria local.
test('Aula ficticia: navegación de clase, materia, unidad y publicación', async ({ page, browserName, isMobile }) => {
  // Una defensa adicional: las peticiones PostgREST no salen al exterior.
  await page.route(/\/rest\/v1\//, route => route.abort());
  // Vista previa exclusiva de CI: sirve la versión propuesta del puente
  // desde el checkout de la rama, nunca cambia GitHub Pages ni Supabase.
  if (process.env.TRIBECA_AUDIT_PREVIEW_FIX === '1') {
    const fixedProgress = await readFile(new URL('../resource-progress.js', import.meta.url), 'utf8');
    await page.route('**/resource-progress.js*', route => route.fulfill({
      status: 200, contentType: 'application/javascript; charset=utf-8',
      body: fixedProgress,
    }));
  }
  await page.goto('./#inicio', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#t16LoginForm')).toBeVisible({ timeout: 45_000 });

  await installAnonymousSyntheticStudent(page);
  // El encabezado antiguo permanece oculto; la navegación vigente es lateral.
  await expect(page.locator('#ta276-sidebar')).toBeAttached();
  await expect(page.locator('main#inicio')).not.toHaveAttribute('inert', '');
  if (browserName === 'webkit' && isMobile) {
    const install = page.locator('#tribecaPwaInstallCta');
    await expect(install).toBeVisible();
    await expect(install).not.toHaveAttribute('inert', '');
    expect(await install.evaluate(el=>getComputedStyle(el).position)).toBe('static');
  }

  // El acceso al aula y su título se identifican por su función, al margen del diseño.
  const classroom = page.locator(`main#inicio button[data-ta267-class="${QA_IDS.classId}"]`);
  await expect(classroom).toBeVisible();
  await expect(classroom).toHaveAccessibleName(new RegExp(QA_CLASS_NAME));
  await classroom.click();

  await expect(page.locator('main#inicio h1').filter({ hasText: QA_CLASS_NAME })).toBeVisible();
  const subject = page.locator(`main#inicio button[data-class-id="${QA_IDS.classId}"][data-class-subject="${QA_IDS.subjectId}"]`);
  await expect(subject).toBeVisible();
  await expect(subject).toContainText(QA_SUBJECT_NAME);
  await expect(subject).toHaveCSS('border-left-width', '0px');
  await expect(subject.locator('svg use')).toBeAttached();
  await subject.click();

  const unit = page.locator(`[data-ta268-unit-id="${QA_IDS.unitId}"]`);
  await expect(unit).toBeVisible();
  await expect(unit).toContainText('Unidad QA 1 · Fracciones');

  const plain = unit.locator(`[data-ta268-id="${QA_IDS.materialId}"]`);
  await expect(plain).toBeVisible();
  await plain.click();
  const viewer = page.locator('#ta267MaterialViewer');
  await expect(viewer).toBeVisible();
  await expect(viewer).toContainText('1/2 + 1/2 = 1.');
  await viewer.locator('[data-ta267-viewer-close]').click();

  const visual = unit.locator(`[data-ta268-id="${QA_IDS.interactiveId}"]`);
  await expect(visual).toBeVisible();
  await visual.click();
  await expect(viewer).toBeVisible();
  const embed = viewer.frameLocator('iframe[title="Recurso interactivo"]');
  await expect(embed.locator('#qa-interactive-proof')).toBeVisible({ timeout: 20_000 });
  await embed.locator('#qa-check').click();
  await expect(embed.locator('#qa-answer')).toHaveText('Funciona');

  const width = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(width, 'La navegación de QA no debe provocar scroll horizontal').toBeLessThanOrEqual(2);
});


test('Los HTML adjuntos de Storage se abren como actividades, nunca como código fuente', async ({ page, context }) => {
  const url='https://fuhkvjyfwkggjaqxfsgv.supabase.co/storage/v1/object/public/tribeca-public-assets/qa/open.html';
  await context.route(url, route=>route.fulfill({
    status:200, contentType:'text/plain',
    headers:{'access-control-allow-origin':'*','content-security-policy':"default-src 'none'; sandbox"},
    body:'<!doctype html><html lang="es"><body><h1 id="storage-qa-proof">Actividad interactiva funcional</h1><button id="qa-action">Responder</button><output id="qa-result"></output><script>document.getElementById("qa-action").onclick=()=>document.getElementById("qa-result").textContent="Correcto";</script></body></html>'
  }));
  await page.route(/\/rest\/v1\//,route=>route.abort());
  await page.goto('./#inicio',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#t16LoginForm')).toBeVisible({timeout:45000});
  await installAnonymousSyntheticStudent(page);
  await page.evaluate(({id,url})=>{
    const m=window.TribecaAuth.data.materials.find(m=>m.id===id);
    m.material_type='presentacion';
    m.embed_code='';
    m.embed_url=url;
    m.attachments=[{name:'Recurso completo · actividad.html',type:'text/html',kind:'tribeca-resource-package-v197',url}];
    window.openTool('home');
  },{id:QA_IDS.interactiveId,url});
  await page.locator('[data-ta267-class="'+QA_IDS.classId+'"]').click();
  await page.locator('[data-class-subject="'+QA_IDS.subjectId+'"]').click();
  await page.locator('[data-ta268-id="'+QA_IDS.interactiveId+'"]').click();
  const viewer=page.locator('#ta267MaterialViewer');
  await expect(viewer).toBeVisible();
  const link=viewer.locator('.attachment-pill');
  const href=await link.getAttribute('href');
  expect(href).toContain('tribeca-package-viewer.html?url=');
  expect(href).toContain(encodeURIComponent(url));
  expect(href).not.toBe(url);
  await page.goto(new URL(href,page.url()).href,{waitUntil:'domcontentloaded'});
  const resource=page.frameLocator('#resourceFrame');
  await expect(resource.locator('#storage-qa-proof')).toHaveText('Actividad interactiva funcional',{timeout:20000});
  await resource.locator('#qa-action').click();
  await expect(resource.locator('#qa-result')).toHaveText('Correcto');
});
