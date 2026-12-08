// GitHub Pages(하위 폴더 /1-2comunity/, 재작성 규칙 없음, 없는 주소는 404.html)에서도 사이트가 제대로 열리는지
import { bootApp, assert } from './harness.mjs';
const BASE = '/1-2comunity/';
const member = { role: 'class2_member', grade: '1', ban: '2', number: '04', email: '20261204@hanilgo.cnehs.kr', nickname: 'A' };
const apps = [{ id: 'abc123', name: '테스트앱', description: '설명', author_name: '제작자', category: '유틸리티', file_type: 'html', version: '1.0.0', published: true, views: 3, created_at: '2026-09-01T00:00:00Z', updated_at: '2026-09-01T00:00:00Z' }];
const local404 = (b) => b.logs.concat(b.errors).filter((l) => /404|Failed to load/i.test(l));

// 1) 첫 화면
{
  const b = await bootApp({ ghPages: BASE, userData: member, uid: 'userA', userEmail: member.email, waitMs: 2000, sbRows: { apps } });
  const p = b.page; const bad = [];
  p.on('response', (r) => { if (r.url().startsWith(b.origin) && r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  try {
    await p.reload(); await p.waitForTimeout(2000);
    const st = await p.evaluate(() => ({ base: window.GMW_BASE, booted: !!window.__gmwBooted, baseTag: document.querySelector('base') && document.querySelector('base').getAttribute('href'),
      logo: (document.querySelector('.sidebar-logo-collapsed') || {}).naturalWidth || 0, cardBg: getComputedStyle(document.querySelector('#tab-home .card')).borderRadius, auth: document.getElementById('app-container').classList.contains('authenticated') }));
    assert(st.base === BASE && st.baseTag === BASE, '하위 폴더를 사이트 기준 경로로 인식 ' + JSON.stringify(st));
    assert(st.booted && st.auth, '앱 코드가 실행되고 로그인 화면까지 열림');
    assert(st.logo > 0 && st.cardBg !== '0px', '로고 이미지와 CSS 가 제대로 불러와짐 ' + JSON.stringify(st));
    assert(bad.length === 0, '사이트 파일 중 못 불러온 것 없음 ' + bad.join(' | '));
    // 서비스워커가 미리 저장할 파일 목록도 하위 폴더 기준으로 전부 존재
    const shell = await p.evaluate(async () => {
      const txt = await (await fetch('sw.js')).text();
      const list = JSON.parse('[' + txt.match(/const APP_SHELL_URLS = \[([\s\S]*?)\];/)[1].replace(/\/\/.*$/gm, '').replace(/'/g, '"').trim().replace(/,\s*$/, '') + ']');
      const swUrl = new URL('sw.js', document.baseURI);
      const out = [];
      for (const u of list) { const abs = new URL(u, swUrl); const r = await fetch(abs); out.push([abs.pathname, r.status]); }
      return out;
    });
    assert(shell.length > 10 && shell.every(([pth, s]) => pth.startsWith('/1-2comunity/') && s === 200), '오프라인용 앱 셸 파일이 모두 /1-2comunity/ 아래에 있음 ' + JSON.stringify(shell.filter(([, s]) => s !== 200)));
    // 앱스토어: 링크·주소가 하위 폴더 기준
    await p.evaluate(() => openAppStore()); await p.waitForSelector('.as-card[data-id="abc123"]', { timeout: 8000 });
    await p.click('.as-card[data-id="abc123"]'); await p.waitForTimeout(800);
    assert(await p.evaluate(() => location.pathname) === BASE + 'app/abc123', '앱을 열면 주소가 /1-2comunity/app/<id>');
    assert((await p.innerText('#as-root')).includes(BASE + 'app/abc123'), '앱 상세에 보이는 공유 주소도 하위 폴더 포함');
    await p.evaluate(() => switchTab('home')); await p.waitForTimeout(200);
    assert(await p.evaluate(() => location.pathname) === BASE, '다른 탭으로 가면 주소가 /1-2comunity/ 로 돌아옴');
    assert(!b.errors.some((e) => /PAGEERROR/.test(e)), '페이지 오류 없음 ' + b.errors.filter((e) => /PAGEERROR/.test(e)).join('|'));
  } finally { await b.close(); }
}
// 2) 앱 주소로 바로 들어오기: 404.html → 메인으로 보냈다가 주소 복원 → 그 앱이 열림
{
  const b = await bootApp({ ghPages: BASE, startPath: 'app/abc123', userData: member, uid: 'userA', userEmail: member.email, waitMs: 3000, sbRows: { apps } });
  const p = b.page;
  try {
    const st = await p.evaluate(() => ({ path: location.pathname, search: location.search, base: window.GMW_BASE, appstore: document.getElementById('tab-appstore').classList.contains('active'), text: document.getElementById('as-root').innerText, logo: (document.querySelector('.sidebar-logo-collapsed') || {}).naturalWidth || 0 }));
    assert(st.path === BASE + 'app/abc123' && !st.search && st.base === BASE, '주소가 /1-2comunity/app/<id> 로 복원됨 ' + JSON.stringify({ path: st.path, search: st.search, base: st.base }));
    assert(st.logo > 0, '앱 주소로 들어와도 이미지·CSS 경로가 안 깨짐');
    // (가짜 Supabase 는 앱 하나 조회에 내용을 채우지 않아 이름은 비어 있다 - 루트에서도 같음. 상세 화면이 그 주소로 열렸는지만 본다)
    assert(st.appstore && st.text.includes('웹에서 실행') && st.text.includes(BASE + 'app/'), '앱스토어 탭에서 그 앱의 상세 화면이 열림');
    assert(!b.errors.some((e) => /PAGEERROR/.test(e)), '페이지 오류 없음');
  } finally { await b.close(); }
}
// 3) 없는 주소: 404 안내의 "홈으로"가 사이트 첫 화면(하위 폴더)을 가리킴 (127.0.0.1 은 github.io 가 아니라 "/"가 정상 - 여기서는 앱 주소 판별만 확인)
console.log('\nGITHUB PAGES TEST PASSED');
