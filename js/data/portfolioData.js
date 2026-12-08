/**
 * 포트폴리오 초기 데이터 정의.
 * - 콘텐츠(트랙, 기술 스택, 다국어 문구)를 코드 로직과 분리하여 한곳에서 관리한다.
 * - 새 트랙이나 기술을 추가할 때 이 파일의 배열에 항목만 추가하면 검증과 화면 표시가 자동으로 반영된다.
 */
const PORTFOLIO_DATA = {
  profile: {
    name: {
      ko: 'Sewan Oh (오세완)',
      en: 'Sewan Oh',
    },
    subtitle: {
      ko: 'Computer Engineering Student & ROTC 67th Cadet',
      en: 'Computer Engineering Student & ROTC 67th Cadet',
    },
    bio: {
      ko: '한국외국어대학교 글로벌캠퍼스 컴퓨터공학 심화전공 재학 중이며, 정보통신병과 및 국방 IT·C4I 체계 분야의 소프트웨어 엔지니어를 목표로 학습하고 있습니다.',
      en: 'Pursuing an intensive major in Computer Engineering at Hankuk University of Foreign Studies (Global Campus), preparing to become a software engineer specializing in the Signal Corps and Defense IT / C4I systems.',
    },
    githubLabel: 'github.com/swo3399',
    githubUrl: 'https://github.com/swo3399',
    email: 'swo3399@hufs.ac.kr',
  },

  uiText: {
    trackHint: {
      ko: '카드를 클릭하면 아래 Skills & Tools에서 연관 기술만 모아볼 수 있습니다.',
      en: 'Click a card to filter related skills in Skills & Tools below.',
    },
    searchPlaceholder: {
      ko: '기술명 또는 카테고리 검색...',
      en: 'Search skills or categories...',
    },
    resetFilter: {
      ko: '필터 초기화',
      en: 'Reset Filters',
    },
    emptySkills: {
      ko: '조건에 일치하는 기술 항목이 없습니다.',
      en: 'No matching skills found for the current filters.',
    },
    activeTrackPrefix: {
      ko: '선택된 트랙:',
      en: 'Active track:',
    },
    addSkillToggle: {
      ko: '+ 기술 추가 테스트',
      en: '+ Test Add Skill',
    },
    addSkillNamePlaceholder: {
      ko: '기술명 입력 (예: Linux)',
      en: 'Skill name (e.g. Linux)',
    },
    addSkillSubmit: {
      ko: '등록',
      en: 'Add',
    },
    addSkillSuccess: {
      ko: '기술이 목록에 추가되었습니다.',
      en: 'Skill has been added to the catalog.',
    },
    categories: {
      All: { ko: '전체', en: 'All' },
      Language: { ko: '언어', en: 'Language' },
      Web: { ko: '웹', en: 'Web' },
      'CS & Systems': { ko: 'CS·시스템', en: 'CS & Systems' },
      Tooling: { ko: '도구', en: 'Tooling' },
    },
  },

  sections: [
    {
      id: 'focus-track',
      title: { ko: 'Focus & Track', en: 'Focus & Track' },
      initialExpanded: true,
    },
    {
      id: 'skills-tools',
      title: { ko: 'Skills & Tools', en: 'Skills & Tools' },
      initialExpanded: true,
    },
  ],

  tracks: [
    {
      id: 'computer-engineering',
      title: {
        ko: 'Computer Engineering',
        en: 'Computer Engineering',
      },
      description: {
        ko: '자료구조, 알고리즘, 웹 프로그래밍 및 시스템 기초를 중심으로 탄탄한 소프트웨어 개발 역량을 쌓고 있습니다.',
        en: 'Building a solid foundation in software engineering through data structures, algorithms, web programming, and computer systems.',
      },
      relatedSkills: ['C++', 'Python', 'Java', 'HTML / CSS / JS', 'Algorithms', 'Network & Systems', 'Git & GitHub'],
    },
    {
      id: 'signal-c4i',
      title: {
        ko: 'Signal Corps & C4I',
        en: 'Signal Corps & C4I',
      },
      description: {
        ko: '학군사관(ROTC 67기) 후보생으로서 정보통신병과 임관과 지휘통신·네트워크 체계 운용 전문성을 준비하고 있습니다.',
        en: 'As an ROTC 67th Cadet, preparing for commissioning into the Signal Corps with expertise in tactical communications and network system operations.',
      },
      relatedSkills: ['Network & Systems'],
    },
    {
      id: 'practical-automation',
      title: {
        ko: 'Practical Automation',
        en: 'Practical Automation',
      },
      description: {
        ko: 'Python과 스크립팅을 활용해 반복적인 문서·데이터 처리 작업을 효율화하고 실용적인 도구를 설계하는 데 관심이 많습니다.',
        en: 'Interested in streamlining repetitive document and data workflows using Python and scripting to design practical everyday tools.',
      },
      relatedSkills: ['Python', 'Git & GitHub'],
    },
  ],

  skills: [
    { name: 'C++', category: 'Language', trackIds: ['computer-engineering'] },
    { name: 'Python', category: 'Language', trackIds: ['computer-engineering', 'practical-automation'] },
    { name: 'Java', category: 'Language', trackIds: ['computer-engineering'] },
    { name: 'HTML / CSS / JS', category: 'Web', trackIds: ['computer-engineering'] },
    { name: 'Algorithms', category: 'CS & Systems', trackIds: ['computer-engineering'] },
    { name: 'Network & Systems', category: 'CS & Systems', trackIds: ['computer-engineering', 'signal-c4i'] },
    { name: 'Git & GitHub', category: 'Tooling', trackIds: ['computer-engineering', 'practical-automation'] },
  ],
};

if (typeof window !== 'undefined') {
  window.PORTFOLIO_DATA = PORTFOLIO_DATA;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PORTFOLIO_DATA };
}
