/**
 * 포트폴리오 객체지향 개선 동작 자동 검증 테스트 (Node.js 내장 assert 사용)
 * 실행 방법: node tests/portfolio.test.js
 */
const assert = require('node:assert/strict');
const { LocalizedText } = require('../js/models/LocalizedText');
const { TrackCard } = require('../js/models/TrackCard');
const { SkillBadge } = require('../js/models/SkillBadge');
const { PortfolioCatalog } = require('../js/models/PortfolioCatalog');
const { LanguageState } = require('../js/state/LanguageState');
const { FilterState } = require('../js/state/FilterState');
const { CollapsibleSection } = require('../js/state/CollapsibleSection');
const { PORTFOLIO_DATA } = require('../js/data/portfolioData');

let passed = 0;
let failed = 0;

function runTest(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`[PASS] ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`[FAIL] ${name}`);
    console.error(`       ${err.message}`);
  }
}

console.log('=== Portfolio OOP Verification Suite ===\n');

// 1. 정상 동작 (Normal Behavior)
runTest('1. 한국어/영어 전환 시 동일 TrackCard 객체가 언어별 텍스트를 반환하고 의미를 유지한다', () => {
  const langState = new LanguageState('ko');
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });

  const c4iTrack = catalog.findTrackById('signal-c4i');
  assert.ok(c4iTrack, 'signal-c4i 트랙이 존재해야 합니다.');
  assert.match(c4iTrack.getDescription(langState.current), /학군사관\(ROTC 67기\)/);

  langState.setLanguage('en');
  assert.equal(langState.current, 'en');
  assert.match(c4iTrack.getDescription(langState.current), /ROTC 67th Cadet/);

  // 다시 한국어로 전환해도 원래 내용 그대로 유지
  langState.toggle();
  assert.equal(langState.current, 'ko');
  assert.match(c4iTrack.getDescription(langState.current), /학군사관\(ROTC 67기\)/);
});

runTest('2. 카테고리 필터·검색어·트랙 선택 조합으로 Skills 목록을 정확히 필터링한다', () => {
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });
  const filterState = new FilterState();

  // 카테고리 필터: Language -> C++, Python, Java (3개)
  filterState.setCategory('Language');
  const langSkills = catalog.filterSkills(filterState).map((s) => s.name);
  assert.deepEqual(langSkills, ['C++', 'Python', 'Java']);

  // 트랙 필터 추가: practical-automation -> Python (1개)
  filterState.toggleTrack('practical-automation');
  const autoLangSkills = catalog.filterSkills(filterState).map((s) => s.name);
  assert.deepEqual(autoLangSkills, ['Python']);

  // 검색어 추가: 'py' -> Python (1개)
  filterState.setKeyword('py');
  assert.deepEqual(catalog.filterSkills(filterState).map((s) => s.name), ['Python']);
});

runTest('3. 필터 초기화(reset) 호출 시 원본 기술 목록(7개)을 다시 표시한다', () => {
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });
  const filterState = new FilterState();

  filterState.setCategory('Web');
  filterState.setKeyword('html');
  assert.equal(catalog.filterSkills(filterState).length, 1);

  filterState.reset();
  assert.equal(filterState.isActive(), false);
  assert.equal(catalog.filterSkills(filterState).length, 7);
});

// 2. 경계·예외 상황 (Boundary & Invalid Input)
runTest('4. 지원하지 않는 언어 코드 요청을 거부하고 기존 언어 상태를 유지한다', () => {
  const langState = new LanguageState('ko');
  assert.throws(() => langState.setLanguage('jp'), /지원하지 않는 언어 코드/);
  assert.equal(langState.current, 'ko');

  const text = new LocalizedText({ ko: '소개', en: 'About' });
  assert.throws(() => text.get('fr'), /지원하지 않는 언어 코드/);
});

runTest('5. 필수 정보(한국어/영어 텍스트, 기술명, 허용 카테고리)가 누락되거나 잘못되면 객체 생성을 거부한다', () => {
  assert.throws(() => new LocalizedText({ ko: '   ', en: 'Hello' }), /한국어\(ko\) 텍스트/);
  assert.throws(() => new LocalizedText({ ko: '안녕', en: '' }), /영어\(en\) 텍스트/);
  assert.throws(() => new SkillBadge({ name: '   ', category: 'Language' }), /기술 이름/);
  assert.throws(
    () => new SkillBadge({ name: 'Docker', category: 'InvalidCategory' }),
    /허용되지 않은 카테고리/
  );
});

runTest('6. 중복 기술 등록(대소문자 무시)을 거부하고 기존 목록 상태를 유지한다', () => {
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });

  const beforeCount = catalog.getAllSkills().length;
  assert.throws(
    () => catalog.addSkill({ name: 'python', category: 'Language' }),
    /이미 등록된 기술/
  );
  assert.equal(catalog.getAllSkills().length, beforeCount);
});

runTest('7. 검색 결과가 없는 경우 빈 배열을 반환하며 오류를 발생시키지 않는다', () => {
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });
  const filterState = new FilterState();

  filterState.setKeyword('NonExistentTechXYZ');
  const results = catalog.filterSkills(filterState);
  assert.deepEqual(results, []);
});

// 3. 상태 유지 (State Preservation & Isolation)
runTest('8. 한 섹션을 접어도 다른 섹션의 펼침 상태는 변경되지 않는다', () => {
  const focusSection = new CollapsibleSection(PORTFOLIO_DATA.sections[0]);
  const skillsSection = new CollapsibleSection(PORTFOLIO_DATA.sections[1]);

  assert.equal(focusSection.isExpanded, true);
  assert.equal(skillsSection.isExpanded, true);

  focusSection.toggle();
  assert.equal(focusSection.isExpanded, false);
  assert.equal(skillsSection.isExpanded, true);
});

runTest('9. 언어를 전환해도 섹션 접힘 상태와 필터 조건, 원본 카탈로그가 의도치 않게 초기화되지 않는다', () => {
  const langState = new LanguageState('ko');
  const filterState = new FilterState();
  const focusSection = new CollapsibleSection(PORTFOLIO_DATA.sections[0]);
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });

  focusSection.collapse();
  filterState.setCategory('CS & Systems');

  // 언어 전환: ko -> en
  langState.setLanguage('en');

  assert.equal(focusSection.isExpanded, false);
  assert.equal(focusSection.getToggleLabel(langState.current), 'Expand');
  assert.equal(filterState.category, 'CS & Systems');
  assert.deepEqual(
    catalog.filterSkills(filterState).map((s) => s.name),
    ['Algorithms', 'Network & Systems']
  );
});

runTest('10. 외부에서 반환 배열을 수정해도 PortfolioCatalog 원본 목록은 안전하게 보호된다', () => {
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });

  const exportedSkills = catalog.getAllSkills();
  exportedSkills.pop();
  assert.equal(catalog.getAllSkills().length, 7);
});

// 4. 확장·변경 (Extensibility)
runTest('11. 새 TrackCard와 SkillBadge를 추가해도 기존 다국어·필터 기능이 수정 없이 동작한다', () => {
  const catalog = new PortfolioCatalog({
    tracks: PORTFOLIO_DATA.tracks,
    skills: PORTFOLIO_DATA.skills,
  });
  const filterState = new FilterState();

  catalog.addTrack({
    id: 'security-ops',
    title: { ko: 'System Security', en: 'System Security' },
    description: {
      ko: '네트워크 보안 기초와 안전한 시스템 구성을 학습합니다.',
      en: 'Learning fundamentals of network security and resilient system configuration.',
    },
    relatedSkills: ['Linux'],
  });
  catalog.addSkill({
    name: 'Linux',
    category: 'CS & Systems',
    trackIds: ['security-ops'],
  });

  assert.equal(catalog.getAllTracks().length, 4);
  assert.equal(catalog.getAllSkills().length, 8);

  filterState.toggleTrack('security-ops');
  assert.deepEqual(catalog.filterSkills(filterState).map((s) => s.name), ['Linux']);
  assert.equal(
    catalog.findTrackById('security-ops').getDescription('en'),
    'Learning fundamentals of network security and resilient system configuration.'
  );
});

console.log(`\nResult: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
