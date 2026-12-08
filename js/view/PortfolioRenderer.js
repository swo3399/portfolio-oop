/**
 * 도메인 객체와 상태 객체의 데이터를 브라우저 DOM으로 표현하는 전담 뷰 객체.
 * - 책임: 오직 화면 렌더링만 담당한다. 필터 계산, 데이터 검증, 상태 변경은 수행하지 않는다.
 */
class PortfolioRenderer {
  #elements;
  #profile;
  #uiText;

  constructor({ elements, profile, uiText }) {
    this.#elements = elements;
    this.#profile = profile;
    this.#uiText = uiText;
  }

  /** 상단 프로필 영역 및 언어 버튼 상태 렌더링 */
  renderHeader(lang) {
    document.documentElement.lang = lang;
    this.#elements.profileName.textContent = this.#profile.name.get(lang);
    this.#elements.profileSubtitle.textContent = this.#profile.subtitle.get(lang);
    this.#elements.profileBio.textContent = this.#profile.bio.get(lang);

    const langButtons = this.#elements.langSwitcher.querySelectorAll('[data-lang]');
    for (const btn of langButtons) {
      const isActive = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    }
  }

  /** 개별 섹션의 제목과 펼침/접힘 상태 렌더링 */
  renderSectionState(section, lang) {
    const titleEl = document.querySelector(`[data-section-title="${section.id}"]`);
    const btnEl = document.querySelector(`[data-section-toggle="${section.id}"]`);
    const bodyEl = document.querySelector(`[data-section-body="${section.id}"]`);

    if (titleEl) {
      titleEl.textContent = section.getTitle(lang);
    }
    if (btnEl) {
      btnEl.textContent = section.getToggleLabel(lang);
      btnEl.setAttribute('aria-expanded', String(section.isExpanded));
    }
    if (bodyEl) {
      bodyEl.hidden = !section.isExpanded;
    }
  }

  /** Focus & Track 카드 목록 렌더링 */
  renderTracks(tracks, selectedTrackId, lang) {
    this.#elements.trackHint.textContent = this.#uiText.trackHint.get(lang);
    this.#elements.trackGrid.innerHTML = '';

    for (const track of tracks) {
      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.className = 'track-card';
      cardEl.dataset.trackId = track.id;

      const isSelected = selectedTrackId === track.id;
      cardEl.classList.toggle('is-selected', isSelected);
      cardEl.setAttribute('aria-pressed', String(isSelected));

      const titleEl = document.createElement('h3');
      titleEl.className = 'track-card__title';
      titleEl.textContent = track.getTitle(lang);

      const descEl = document.createElement('p');
      descEl.className = 'track-card__desc';
      descEl.textContent = track.getDescription(lang);

      cardEl.appendChild(titleEl);
      cardEl.appendChild(descEl);
      this.#elements.trackGrid.appendChild(cardEl);
    }
  }

  /** Skills & Tools 필터 UI 및 기술 뱃지 목록 렌더링 */
  renderSkills({ skills, filterCriteria, categoryCounts, selectedTrack, lang }) {
    // 검색 입력창 플레이스홀더 및 버튼 라벨
    this.#elements.searchInput.placeholder = this.#uiText.searchPlaceholder.get(lang);
    if (this.#elements.searchInput.value !== filterCriteria.keyword) {
      this.#elements.searchInput.value = filterCriteria.keyword;
    }

    this.#elements.resetBtn.textContent = this.#uiText.resetFilter.get(lang);
    const hasActiveFilter =
      filterCriteria.category !== 'All' ||
      filterCriteria.keyword.length > 0 ||
      filterCriteria.selectedTrackId !== null;
    this.#elements.resetBtn.hidden = !hasActiveFilter;

    // 카테고리 필터 버튼
    this.#elements.categoryBar.innerHTML = '';
    for (const category of FilterState.VALID_CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill';
      btn.dataset.category = category;
      btn.classList.toggle('is-active', filterCriteria.category === category);
      btn.setAttribute('aria-pressed', String(filterCriteria.category === category));

      const label = this.#uiText.categories[category].get(lang);
      const count = categoryCounts[category] || 0;
      btn.textContent = `${label} (${count})`;
      this.#elements.categoryBar.appendChild(btn);
    }

    // 선택된 트랙 배너
    if (selectedTrack) {
      this.#elements.activeTrackBanner.hidden = false;
      this.#elements.activeTrackBanner.textContent = `${this.#uiText.activeTrackPrefix.get(lang)} ${selectedTrack.getTitle(lang)}`;
    } else {
      this.#elements.activeTrackBanner.hidden = true;
      this.#elements.activeTrackBanner.textContent = '';
    }

    // 기술 뱃지 목록
    this.#elements.skillsList.innerHTML = '';
    if (skills.length === 0) {
      const emptyEl = document.createElement('p');
      emptyEl.className = 'empty-state';
      emptyEl.textContent = this.#uiText.emptySkills.get(lang);
      this.#elements.skillsList.appendChild(emptyEl);
    } else {
      for (const skill of skills) {
        const badge = document.createElement('span');
        badge.className = 'skill-badge';
        badge.dataset.category = skill.category;
        badge.title = this.#uiText.categories[skill.category].get(lang);
        badge.textContent = skill.name;
        this.#elements.skillsList.appendChild(badge);
      }
    }

    // 기술 추가 테스트 폼 라벨 갱신
    this.#elements.addSkillToggleBtn.textContent = this.#uiText.addSkillToggle.get(lang);
    this.#elements.addSkillNameInput.placeholder = this.#uiText.addSkillNamePlaceholder.get(lang);
    this.#elements.addSkillSubmitBtn.textContent = this.#uiText.addSkillSubmit.get(lang);
  }

  /** 기술 추가 검증 피드백 메시지 표시 */
  renderFeedback(message, type = 'info') {
    if (!message) {
      this.#elements.formFeedback.hidden = true;
      this.#elements.formFeedback.textContent = '';
      this.#elements.formFeedback.className = 'form-feedback';
      return;
    }
    this.#elements.formFeedback.hidden = false;
    this.#elements.formFeedback.textContent = message;
    this.#elements.formFeedback.className = `form-feedback is-${type}`;
  }
}

if (typeof window !== 'undefined') {
  window.PortfolioRenderer = PortfolioRenderer;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PortfolioRenderer };
}
