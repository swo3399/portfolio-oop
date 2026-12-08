/**
 * 사용자 요청(이벤트)을 받아 도메인·상태·뷰 객체 간의 협력을 조정하는 컨트롤러 객체.
 * - 책임:
 *   1) DOM 이벤트를 받아 적절한 상태/도메인 객체에 작업을 위임한다.
 *   2) 변경된 결과를 PortfolioRenderer에 전달해 화면을 일관되게 갱신한다.
 *   3) 도메인 규칙 위반 예외를 잡아 사용자에게 안내하되, 기존 유효 상태는 훼손하지 않는다.
 */
class PortfolioController {
  #catalog;
  #languageState;
  #filterState;
  #sections;
  #renderer;
  #uiText;

  constructor({ catalog, languageState, filterState, sections, renderer, uiText }) {
    this.#catalog = catalog;
    this.#languageState = languageState;
    this.#filterState = filterState;
    this.#sections = new Map(sections.map((section) => [section.id, section]));
    this.#renderer = renderer;
    this.#uiText = uiText;
  }

  /** 초기 렌더링 및 이벤트 바인딩 */
  init(elements) {
    this.#bindEvents(elements);
    this.renderAll();
  }

  /** 전체 화면을 현재 객체 상태 기준으로 다시 그린다. */
  renderAll() {
    const lang = this.#languageState.current;
    const criteria = this.#filterState.getCriteria();
    const tracks = this.#catalog.getAllTracks();
    const filteredSkills = this.#catalog.filterSkills(this.#filterState);
    const categoryCounts = this.#catalog.getCategoryCounts();
    const selectedTrack = criteria.selectedTrackId
      ? this.#catalog.findTrackById(criteria.selectedTrackId)
      : null;

    this.#renderer.renderHeader(lang);
    for (const section of this.#sections.values()) {
      this.#renderer.renderSectionState(section, lang);
    }
    this.#renderer.renderTracks(tracks, criteria.selectedTrackId, lang);
    this.#renderer.renderSkills({
      skills: filteredSkills,
      filterCriteria: criteria,
      categoryCounts,
      selectedTrack,
      lang,
    });
  }

  /** 언어 전환 요청 처리 (섹션 펼침 상태와 필터 상태는 유지됨) */
  handleLanguageChange(lang) {
    try {
      this.#languageState.setLanguage(lang);
      this.renderAll();
    } catch (error) {
      this.#renderer.renderFeedback(error.message, 'error');
    }
  }

  /** 섹션 펼침/접힘 요청 처리 (대상 섹션만 독립적으로 변경) */
  handleSectionToggle(sectionId) {
    const section = this.#sections.get(sectionId);
    if (!section) {
      return;
    }
    section.toggle();
    this.#renderer.renderSectionState(section, this.#languageState.current);
  }

  /** 트랙 카드 클릭 처리 (연관 기술 필터 토글) */
  handleTrackSelect(trackId) {
    this.#filterState.toggleTrack(trackId);
    this.renderAll();
  }

  /** 카테고리 필터 클릭 처리 */
  handleCategoryChange(category) {
    try {
      this.#filterState.setCategory(category);
      this.renderAll();
    } catch (error) {
      this.#renderer.renderFeedback(error.message, 'error');
    }
  }

  /** 검색어 입력 처리 */
  handleSearchInput(keyword) {
    this.#filterState.setKeyword(keyword);
    this.renderAll();
  }

  /** 필터 초기화 처리 */
  handleFilterReset() {
    this.#filterState.reset();
    this.renderAll();
  }

  /** 새 기술 추가 요청 처리 (규칙 검증 실패 시 기존 상태 유지 + 오류 메시지 표시) */
  handleAddSkill({ name, category }) {
    try {
      this.#catalog.addSkill({ name, category, trackIds: [] });
      this.#renderer.renderFeedback(
        this.#uiText.addSkillSuccess.get(this.#languageState.current),
        'success'
      );
      this.renderAll();
      return true;
    } catch (error) {
      this.#renderer.renderFeedback(error.message, 'error');
      return false;
    }
  }

  #bindEvents(elements) {
    // 1. 한국어 / 영어 전환 버튼
    elements.langSwitcher.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-lang]');
      if (!btn) return;
      this.handleLanguageChange(btn.dataset.lang);
    });

    // 2. 섹션 접기/펼치기 버튼
    document.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-section-toggle]');
      if (!btn) return;
      this.handleSectionToggle(btn.dataset.sectionToggle);
    });

    // 3. Focus & Track 카드 클릭 (연관 기술 필터링)
    elements.trackGrid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-track-id]');
      if (!card) return;
      this.handleTrackSelect(card.dataset.trackId);
    });

    // 4. 카테고리 필터 버튼
    elements.categoryBar.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-category]');
      if (!btn) return;
      this.handleCategoryChange(btn.dataset.category);
    });

    // 5. 검색 입력
    elements.searchInput.addEventListener('input', (event) => {
      this.handleSearchInput(event.target.value);
    });

    // 6. 필터 초기화
    elements.resetBtn.addEventListener('click', () => {
      this.handleFilterReset();
    });

    // 7. 기술 추가 테스트 폼 토글 및 제출
    elements.addSkillToggleBtn.addEventListener('click', () => {
      elements.addSkillForm.hidden = !elements.addSkillForm.hidden;
      this.#renderer.renderFeedback('');
    });

    elements.addSkillForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const added = this.handleAddSkill({
        name: elements.addSkillNameInput.value,
        category: elements.addSkillCategorySelect.value,
      });
      if (added) {
        elements.addSkillNameInput.value = '';
      }
    });
  }
}

if (typeof window !== 'undefined') {
  window.PortfolioController = PortfolioController;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PortfolioController };
}
