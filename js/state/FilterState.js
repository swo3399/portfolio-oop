/**
 * Skills & Tools 영역의 검색어, 카테고리 필터, 선택된 트랙 조건을 관리하는 상태 객체.
 * - 책임: 현재 필터 조건을 보관하고, 유효한 조건 변경 및 초기화를 책임진다.
 * - 규칙:
 *   1) 허용되지 않은 카테고리 요청은 거부하고 기존 유효 상태를 유지한다.
 *   2) 동일 트랙을 다시 선택하면 트랙 필터가 해제(토글)된다.
 *   3) reset() 호출 시 모든 조건이 기본값으로 복원된다.
 */
class FilterState {
  static VALID_CATEGORIES = Object.freeze([
    'All',
    'Language',
    'Web',
    'CS & Systems',
    'Tooling',
  ]);

  #category = 'All';
  #keyword = '';
  #selectedTrackId = null;

  get category() {
    return this.#category;
  }

  get keyword() {
    return this.#keyword;
  }

  get selectedTrackId() {
    return this.#selectedTrackId;
  }

  /** 카테고리 변경 (허용되지 않은 값이면 예외를 던지고 기존 상태 유지) */
  setCategory(category) {
    if (!FilterState.VALID_CATEGORIES.includes(category)) {
      throw new Error(`유효하지 않은 필터 카테고리입니다: "${category}"`);
    }
    this.#category = category;
  }

  /** 검색어 변경 (문자열이 아니면 예외를 던지고 기존 상태 유지) */
  setKeyword(keyword) {
    if (typeof keyword !== 'string') {
      throw new Error('검색어는 문자열이어야 합니다.');
    }
    this.#keyword = keyword.trim();
  }

  /** 트랙 필터 토글 (같은 트랙 클릭 시 해제, 다른 트랙 클릭 시 교체) */
  toggleTrack(trackId) {
    if (trackId !== null && (typeof trackId !== 'string' || trackId.trim().length === 0)) {
      throw new Error('유효하지 않은 트랙 ID입니다.');
    }
    const normalized = trackId ? trackId.trim() : null;
    this.#selectedTrackId =
      this.#selectedTrackId === normalized ? null : normalized;
  }

  /** 필터 조건이 하나라도 적용되어 있는지 여부 */
  isActive() {
    return (
      this.#category !== 'All' ||
      this.#keyword.length > 0 ||
      this.#selectedTrackId !== null
    );
  }

  /** 모든 조건을 초기 상태로 복원 */
  reset() {
    this.#category = 'All';
    this.#keyword = '';
    this.#selectedTrackId = null;
  }

  /** 현재 조건 스냅샷 반환 */
  getCriteria() {
    return Object.freeze({
      category: this.#category,
      keyword: this.#keyword,
      selectedTrackId: this.#selectedTrackId,
    });
  }
}

if (typeof window !== 'undefined') {
  window.FilterState = FilterState;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FilterState };
}
