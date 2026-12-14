// 1학년 2반 기본 시간표 = 2026학년도 2학기 전체시간표(2026.12.14) 의 1학년 2반 열
import { bootApp, assert } from './harness.mjs';
const member = { role: 'class2_member', grade: '1', ban: '2', number: '04', email: '20261204@hanilgo.cnehs.kr', nickname: 'A' };
// [교시][월..금]
const want = [
  ['대수 김수원', '영어 신지원', '국어 서인우', '통사 임흥수', '통사 배장렬'],
  ['국어 서인우', '인기초 구재랑', '통과 김강우', '국어 류연득', '국어 서인우'],
  ['영어 신지원', '통과 박영철', '한국사 전대희', '인기초 구재랑', '미술 김윤정'],
  ['체육 박민춘', '통사 윤형덕', '대수 김수원', '영어 DAVID', '미술 김윤정'],
  ['인기초 구재랑', '체육 김동화', '창체 -', '통과 오선', '대수 신중곤'],
  ['통사 윤형덕', '대수 신중곤', '창체 -', '과탐실 오선', '영어 DAVID'],
  ['창체 -', '- -', '- -', '통사 윤형덕', '- -'],
];
const b = await bootApp({ userData: member, uid: 'userA', userEmail: member.email, waitMs: 1500 });
try {
  await b.page.evaluate(() => switchTab('timetable')); await b.page.waitForTimeout(300);
  const got = await b.page.evaluate(() => [...document.querySelectorAll('#timetable-tbody tr')].map(tr => [...tr.querySelectorAll('td')].slice(1).map(td => td.firstChild.textContent.trim() + ' ' + td.querySelector('.timetable-sub').textContent.trim())));
  want.forEach((row, i) => assert(JSON.stringify(got[i]) === JSON.stringify(row), `${i + 1}교시 ${row.join(' | ')}${JSON.stringify(got[i]) === JSON.stringify(row) ? '' : '  ← 실제 ' + got[i].join(' | ')}`));
  assert(!b.errors.some((e) => /PAGEERROR/.test(e)), '페이지 오류 없음');
  console.log('\nTIMETABLE TEST PASSED');
} finally { await b.close(); }
