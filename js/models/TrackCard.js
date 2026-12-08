/**
 * Focus & Track 영역의 개별 항목을 표현하는 도메인 객체.
 * - 책임: 언어와 무관한 공통 정보(id, relatedSkills)와 언어별 표현(title, description)을 분리·연결하여 관리한다.
 * - 규칙:
 *   1) id는 공백만으로 이루어질 수 없다.
 *   2) title과 description은 LocalizedText 규칙(ko, en 모두 필수)을 만족해야 한다.
 *   3) 외부에서 내부 배열을 직접 수정할 수 없다(방어적 복사).
 */
class TrackCard {
  #id;
  #title;
  #description;
  #relatedSkills;

  constructor({ id, title, description, relatedSkills = [] }) {
    const LocalizedTextClass =
      typeof LocalizedText !== 'undefined'
        ? LocalizedText
        : require('./LocalizedText').LocalizedText;

    if (typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('TrackCard의 id는 비어 있을 수 없습니다.');
    }
    if (!Array.isArray(relatedSkills)) {
      throw new Error('TrackCard의 relatedSkills는 배열이어야 합니다.');
    }

    this.#id = id.trim();
    this.#title =
      title instanceof LocalizedTextClass
        ? title
        : new LocalizedTextClass(title || {});
    this.#description =
      description instanceof LocalizedTextClass
        ? description
        : new LocalizedTextClass(description || {});

    const normalizedSkills = [];
    const seen = new Set();
    for (const skill of relatedSkills) {
      if (typeof skill !== 'string' || skill.trim().length === 0) {
        continue;
      }
      const trimmed = skill.trim();
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        normalizedSkills.push(trimmed);
      }
    }
    this.#relatedSkills = Object.freeze(normalizedSkills);
    Object.freeze(this);
  }

  get id() {
    return this.#id;
  }

  /** 지정된 언어의 제목을 반환한다. */
  getTitle(lang = 'ko') {
    return this.#title.get(lang);
  }

  /** 지정된 언어의 설명을 반환한다. */
  getDescription(lang = 'ko') {
    return this.#description.get(lang);
  }

  /** 방어적 복사본을 반환하여 외부 변경으로부터 내부 상태를 보호한다. */
  get relatedSkills() {
    return [...this.#relatedSkills];
  }

  /** 특정 기술 이름이 이 트랙과 연관되어 있는지 판별한다. */
  includesSkill(skillName) {
    if (typeof skillName !== 'string') {
      return false;
    }
    const target = skillName.trim().toLowerCase();
    return this.#relatedSkills.some((s) => s.toLowerCase() === target);
  }
}

if (typeof window !== 'undefined') {
  window.TrackCard = TrackCard;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TrackCard };
}
