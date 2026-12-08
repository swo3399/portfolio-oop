/**
 * Skills & Tools 영역의 개별 기술 항목을 표현하는 도메인 객체.
 * - 책임: 기술명, 카테고리, 연관 트랙 정보를 캡슐화하고 유효성 및 검색/필터 일치 여부를 스스로 판단한다.
 * - 규칙: name은 비어 있을 수 없으며, category는 허용된 목록에 포함되어야 한다.
 */
class SkillBadge {
  static ALLOWED_CATEGORIES = Object.freeze([
    'Language',
    'Web',
    'CS & Systems',
    'Tooling',
  ]);

  #name;
  #category;
  #trackIds;

  constructor({ name, category, trackIds = [] }) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('기술 이름(name)은 비어 있을 수 없습니다.');
    }
    if (!SkillBadge.ALLOWED_CATEGORIES.includes(category)) {
      throw new Error(
        `허용되지 않은 카테고리입니다: "${category}". (허용값: ${SkillBadge.ALLOWED_CATEGORIES.join(', ')})`
      );
    }
    if (!Array.isArray(trackIds)) {
      throw new Error('trackIds는 배열이어야 합니다.');
    }

    this.#name = name.trim();
    this.#category = category;

    const normalizedTracks = [];
    const seen = new Set();
    for (const id of trackIds) {
      if (typeof id === 'string' && id.trim().length > 0) {
        const trimmed = id.trim();
        if (!seen.has(trimmed)) {
          seen.add(trimmed);
          normalizedTracks.push(trimmed);
        }
      }
    }
    this.#trackIds = Object.freeze(normalizedTracks);
    Object.freeze(this);
  }

  get name() {
    return this.#name;
  }

  get category() {
    return this.#category;
  }

  get trackIds() {
    return [...this.#trackIds];
  }

  /** 카테고리 조건과 일치하는지 판단한다. ('All'이면 항상 true) */
  matchesCategory(category) {
    if (!category || category === 'All') {
      return true;
    }
    return this.#category === category;
  }

  /** 검색 키워드가 기술명 또는 카테고리에 포함되는지 판단한다. */
  matchesKeyword(keyword) {
    if (!keyword || keyword.trim().length === 0) {
      return true;
    }
    const q = keyword.trim().toLowerCase();
    return (
      this.#name.toLowerCase().includes(q) ||
      this.#category.toLowerCase().includes(q)
    );
  }

  /** 선택된 트랙 ID와 연관되어 있는지 판단한다. (선택된 트랙이 없으면 항상 true) */
  matchesTrack(trackId) {
    if (!trackId) {
      return true;
    }
    return this.#trackIds.includes(trackId);
  }
}

if (typeof window !== 'undefined') {
  window.SkillBadge = SkillBadge;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SkillBadge };
}
