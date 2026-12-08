/**
 * 한국어(ko)와 영어(en) 텍스트를 한 쌍으로 관리하는 불변 값 객체(Value Object).
 * - 책임: 다국어 표현을 캡슐화하고, 요청된 언어 코드에 해당하는 문자열을 반환한다.
 * - 규칙:
 *   1) ko, en 문자열은 모두 공백이 아닌 유효한 텍스트여야 한다.
 *   2) 지원하지 않는 언어 코드로 조회하면 예외를 발생시킨다.
 */
class LocalizedText {
  static SUPPORTED_LANGS = Object.freeze(['ko', 'en']);

  #ko;
  #en;

  constructor({ ko, en }) {
    if (typeof ko !== 'string' || ko.trim().length === 0) {
      throw new Error('한국어(ko) 텍스트는 비어 있을 수 없습니다.');
    }
    if (typeof en !== 'string' || en.trim().length === 0) {
      throw new Error('영어(en) 텍스트는 비어 있을 수 없습니다.');
    }

    this.#ko = ko.trim();
    this.#en = en.trim();
    Object.freeze(this);
  }

  /** 요청된 언어 코드('ko' | 'en')에 맞는 텍스트를 반환한다. */
  get(lang) {
    if (!LocalizedText.SUPPORTED_LANGS.includes(lang)) {
      throw new Error(
        `지원하지 않는 언어 코드입니다: "${lang}". (허용값: ${LocalizedText.SUPPORTED_LANGS.join(', ')})`
      );
    }
    return lang === 'ko' ? this.#ko : this.#en;
  }

  get ko() {
    return this.#ko;
  }

  get en() {
    return this.#en;
  }
}

if (typeof window !== 'undefined') {
  window.LocalizedText = LocalizedText;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LocalizedText };
}
