/**
 * 포트폴리오의 현재 표시 언어 상태를 관리하는 객체.
 * - 책임: 현재 언어('ko' | 'en')를 보관하고, 유효한 언어 전환 및 토글 동작을 제공한다.
 * - 규칙: 지원하지 않는 언어 코드로 변경을 요청하면 예외를 던지고 기존 유효 상태를 유지한다.
 */
class LanguageState {
  static SUPPORTED_LANGS = Object.freeze(['ko', 'en']);

  #current;

  constructor(initialLang = 'ko') {
    if (!LanguageState.SUPPORTED_LANGS.includes(initialLang)) {
      throw new Error(
        `지원하지 않는 초기 언어입니다: "${initialLang}". (허용값: ${LanguageState.SUPPORTED_LANGS.join(', ')})`
      );
    }
    this.#current = initialLang;
  }

  get current() {
    return this.#current;
  }

  /** 언어를 명시적으로 변경한다. 잘못된 값이면 기존 상태를 유지한다. */
  setLanguage(lang) {
    if (!LanguageState.SUPPORTED_LANGS.includes(lang)) {
      throw new Error(
        `지원하지 않는 언어 코드입니다: "${lang}". (허용값: ${LanguageState.SUPPORTED_LANGS.join(', ')})`
      );
    }
    this.#current = lang;
    return this.#current;
  }

  /** 한국어 <-> 영어 전환 */
  toggle() {
    this.#current = this.#current === 'ko' ? 'en' : 'ko';
    return this.#current;
  }
}

if (typeof window !== 'undefined') {
  window.LanguageState = LanguageState;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LanguageState };
}
