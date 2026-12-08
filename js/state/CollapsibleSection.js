/**
 * 개별 포트폴리오 섹션의 펼침/접힘 상태를 독립적으로 관리하는 객체.
 * - 책임: 섹션 식별자, 다국어 제목(LocalizedText), 현재 펼침 여부(isExpanded)를 관리한다.
 * - 규칙: 한 섹션의 상태 변경이 다른 섹션에 영향을 주지 않으며, 언어를 전환해도 펼침 상태가 유지된다.
 */
class CollapsibleSection {
  #id;
  #title;
  #isExpanded;

  constructor({ id, title, initialExpanded = true }) {
    const LocalizedTextClass =
      typeof LocalizedText !== 'undefined'
        ? LocalizedText
        : require('../models/LocalizedText').LocalizedText;

    if (typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('CollapsibleSection의 id는 비어 있을 수 없습니다.');
    }
    if (typeof initialExpanded !== 'boolean') {
      throw new Error('initialExpanded는 불리언 값이어야 합니다.');
    }

    this.#id = id.trim();
    this.#title =
      title instanceof LocalizedTextClass
        ? title
        : new LocalizedTextClass(title || {});
    this.#isExpanded = initialExpanded;
  }

  get id() {
    return this.#id;
  }

  getTitle(lang = 'ko') {
    return this.#title.get(lang);
  }

  get isExpanded() {
    return this.#isExpanded;
  }

  toggle() {
    this.#isExpanded = !this.#isExpanded;
    return this.#isExpanded;
  }

  expand() {
    this.#isExpanded = true;
    return this.#isExpanded;
  }

  collapse() {
    this.#isExpanded = false;
    return this.#isExpanded;
  }

  getToggleLabel(lang = 'ko') {
    if (lang === 'en') {
      return this.#isExpanded ? 'Collapse' : 'Expand';
    }
    return this.#isExpanded ? '접기' : '펼치기';
  }
}

if (typeof window !== 'undefined') {
  window.CollapsibleSection = CollapsibleSection;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CollapsibleSection };
}
