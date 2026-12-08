/**
 * 애플리케이션 진입점(Composition Root).
 * - 데이터(PORTFOLIO_DATA)를 바탕으로 도메인·상태·뷰·컨트롤러 객체를 조립하고 실행한다.
 */
document.addEventListener('DOMContentLoaded', () => {
  const data = window.PORTFOLIO_DATA;

  // 1. 프로필 및 UI 문구를 LocalizedText 값 객체로 래핑
  const profile = {
    name: new LocalizedText(data.profile.name),
    subtitle: new LocalizedText(data.profile.subtitle),
    bio: new LocalizedText(data.profile.bio),
  };

  const uiText = {
    trackHint: new LocalizedText(data.uiText.trackHint),
    searchPlaceholder: new LocalizedText(data.uiText.searchPlaceholder),
    resetFilter: new LocalizedText(data.uiText.resetFilter),
    emptySkills: new LocalizedText(data.uiText.emptySkills),
    activeTrackPrefix: new LocalizedText(data.uiText.activeTrackPrefix),
    addSkillToggle: new LocalizedText(data.uiText.addSkillToggle),
    addSkillNamePlaceholder: new LocalizedText(data.uiText.addSkillNamePlaceholder),
    addSkillSubmit: new LocalizedText(data.uiText.addSkillSubmit),
    addSkillSuccess: new LocalizedText(data.uiText.addSkillSuccess),
    categories: Object.fromEntries(
      Object.entries(data.uiText.categories).map(([key, value]) => [
        key,
        new LocalizedText(value),
      ])
    ),
  };

  // 2. 도메인 컬렉션 및 상태 객체 생성
  const catalog = new PortfolioCatalog({
    tracks: data.tracks,
    skills: data.skills,
  });

  const languageState = new LanguageState('ko');
  const filterState = new FilterState();
  const sections = data.sections.map((sec) => new CollapsibleSection(sec));

  // 3. DOM 요소 참조 수집
  const elements = {
    langSwitcher: document.getElementById('lang-switcher'),
    profileName: document.getElementById('profile-name'),
    profileSubtitle: document.getElementById('profile-subtitle'),
    profileBio: document.getElementById('profile-bio'),
    trackHint: document.getElementById('track-hint'),
    trackGrid: document.getElementById('track-grid'),
    categoryBar: document.getElementById('category-bar'),
    searchInput: document.getElementById('skill-search'),
    resetBtn: document.getElementById('reset-filter-btn'),
    activeTrackBanner: document.getElementById('active-track-banner'),
    skillsList: document.getElementById('skills-list'),
    addSkillToggleBtn: document.getElementById('add-skill-toggle'),
    addSkillForm: document.getElementById('add-skill-form'),
    addSkillNameInput: document.getElementById('new-skill-name'),
    addSkillCategorySelect: document.getElementById('new-skill-category'),
    addSkillSubmitBtn: document.getElementById('add-skill-submit'),
    formFeedback: document.getElementById('form-feedback'),
  };

  // 4. 뷰와 컨트롤러 연결 및 실행
  const renderer = new PortfolioRenderer({ elements, profile, uiText });
  const controller = new PortfolioController({
    catalog,
    languageState,
    filterState,
    sections,
    renderer,
    uiText,
  });

  controller.init(elements);
});
