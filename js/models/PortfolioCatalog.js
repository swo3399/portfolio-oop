/**
 * 포트폴리오의 원본 콘텐츠(TrackCard, SkillBadge)를 관리하는 컬렉션 객체.
 * - 책임: 원본 목록 보관, 중복 등록 방지, 조건에 맞는 조회(필터링) 결과 반환.
 * - 규칙:
 *   1) 동일한 id의 TrackCard나 동일한 이름(대소문자 무시)의 SkillBadge는 중복 등록을 거부한다.
 *   2) 잘못된 등록 요청이 거부되어도 기존 원본 목록의 유효한 상태는 변경되지 않는다.
 *   3) 조회/필터 메서드는 항상 새 배열을 반환하여 원본 목록을 훼손하지 않는다.
 */
class PortfolioCatalog {
  #tracks = [];
  #skills = [];

  constructor({ tracks = [], skills = [] } = {}) {
    for (const track of tracks) {
      this.addTrack(track);
    }
    for (const skill of skills) {
      this.addSkill(skill);
    }
  }

  /** TrackCard 추가 (중복 id 거부) */
  addTrack(trackInput) {
    const TrackCardClass =
      typeof TrackCard !== 'undefined'
        ? TrackCard
        : require('./TrackCard').TrackCard;

    const card =
      trackInput instanceof TrackCardClass
        ? trackInput
        : new TrackCardClass(trackInput);

    const isDuplicate = this.#tracks.some(
      (existing) => existing.id.toLowerCase() === card.id.toLowerCase()
    );
    if (isDuplicate) {
      throw new Error(`이미 등록된 트랙 ID입니다: "${card.id}"`);
    }

    this.#tracks.push(card);
    return card;
  }

  /** SkillBadge 추가 (대소문자 무시 중복 이름 거부) */
  addSkill(skillInput) {
    const SkillBadgeClass =
      typeof SkillBadge !== 'undefined'
        ? SkillBadge
        : require('./SkillBadge').SkillBadge;

    const badge =
      skillInput instanceof SkillBadgeClass
        ? skillInput
        : new SkillBadgeClass(skillInput);

    const isDuplicate = this.#skills.some(
      (existing) => existing.name.toLowerCase() === badge.name.toLowerCase()
    );
    if (isDuplicate) {
      throw new Error(`이미 등록된 기술입니다: "${badge.name}"`);
    }

    this.#skills.push(badge);
    return badge;
  }

  /** 모든 TrackCard의 방어적 복사본 반환 */
  getAllTracks() {
    return [...this.#tracks];
  }

  /** 모든 SkillBadge의 방어적 복사본 반환 */
  getAllSkills() {
    return [...this.#skills];
  }

  /** ID로 특정 트랙 찾기 */
  findTrackById(trackId) {
    return this.#tracks.find((track) => track.id === trackId) || null;
  }

  /**
   * FilterState 객체와 협력하여 조건에 맞는 스킬 목록을 반환한다.
   * 원본 목록(#skills)은 절대 변경되지 않는다.
   */
  filterSkills(filterState) {
    if (!filterState) {
      return this.getAllSkills();
    }

    const { category, keyword, selectedTrackId } = filterState.getCriteria();

    return this.#skills.filter(
      (skill) =>
        skill.matchesCategory(category) &&
        skill.matchesKeyword(keyword) &&
        skill.matchesTrack(selectedTrackId)
    );
  }

  /** 카테고리별 기술 개수를 집계한다. */
  getCategoryCounts() {
    const counts = { All: this.#skills.length };
    for (const skill of this.#skills) {
      counts[skill.category] = (counts[skill.category] || 0) + 1;
    }
    return counts;
  }
}

if (typeof window !== 'undefined') {
  window.PortfolioCatalog = PortfolioCatalog;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PortfolioCatalog };
}
