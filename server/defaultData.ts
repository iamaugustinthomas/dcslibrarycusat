import type {
  DepartmentArchiveItem,
  NewBookItem,
  NoticeItem,
  ResourceLinkItem,
  SiteSettingsData,
} from '../src/types/library.ts';

export const BUILTIN_IMAGE_PRESETS = {
  heroLibrary: '/src/assets/images/hero_dcs_library_1796274075955.jpg',
  universityLibrary: '/src/assets/images/cusat_university_library_1796359492929.jpg',
  welcomeReading: '/src/assets/images/dcs_welcome_reading_1796359494137.jpg',
  cusatCampus: '/src/assets/images/portal_cusat_campus_1796274076825.jpg',
  opacCatalog: '/src/assets/images/portal_opac_catalog_1796274075022.jpg',
  digitalRepository: '/src/assets/images/portal_digital_repository_1796274074532.jpg',
  ejournalsResearch: '/src/assets/images/portal_ejournals_research_1796274076259.jpg',
  academicEbooks: '/src/assets/images/portal_academic_ebooks_1796274076416.jpg',
  bookAiModern: '/src/assets/images/book_ai_modern_1796793015572.jpg',
  bookDataSystems: '/src/assets/images/book_data_systems_1796793014772.jpg',
  bookDeepLearning: '/src/assets/images/book_deep_learning_1796793017150.jpg',
  bookCybersecurity: '/src/assets/images/book_cybersecurity_1796793016459.jpg',
  bookAlgorithms: '/src/assets/images/book_algorithms_1796793017926.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  libraryName: 'DCS Library · CUSAT',
  institutionName: 'Department of Computer Science, Cochin University of Science and Technology',
  heroHeading: 'Department of Computer Science Library',
  heroSubtitle:
    'Search the DCS Koha library holdings, explore national e-journal subscriptions, and access departmental theses, question banks, and research archives from one quiet academic workspace.',
  heroImageUrl: BUILTIN_IMAGE_PRESETS.heroLibrary,
  heroImageCaption: 'DCS Reading Hall · South Kalamassery Campus',
  opacUrl: 'http://opac.cusat.ac.in/',
  opacSearchTemplate: 'http://172.16.65.240:8000/cgi-bin/koha/opac-search.pl?q={query}',
  unionOpacUrl: 'http://unionopac.cusat.ac.in/',
  dcsKohaLabel: 'DCS Koha Students Login OPAC',
  dcsKohaUrl: 'http://172.16.65.240:8000/',
  universityLibraryUrl: 'http://library.cusat.ac.in/',
  announcement: {
    enabled: true,
    message:
      'Extended reading room hours (09:00 – 19:00) are active during End-Semester Examinations. Remote journal access is available via CUSAT IDP.',
    linkLabel: 'Open Remote Access',
    linkUrl: 'https://idp.cusat.ac.in/',
  },
  welcomeSection: {
    heading: 'Welcome to the Department of Computer Science Library',
    paragraphs: [
      'The Department of Computer Science Library is a dedicated knowledge and information centre that supports the academic, teaching, learning and research activities of the Department of Computer Science, Cochin University of Science and Technology (CUSAT).',
      'The library provides access to a wide range of information resources in Computer Science and related disciplines, including Artificial Intelligence, Data Science, Machine Learning, Software Engineering, Computer Networks, Cybersecurity and emerging technologies.',
      'Our mission is to provide an effective and user-friendly learning environment by offering quality information resources, digital services and research support to students, faculty members and research scholars.',
      'We strive to encourage a culture of reading, continuous learning, innovation and academic excellence.',
    ],
    imageUrl: BUILTIN_IMAGE_PRESETS.welcomeReading,
  },
  typography: {
    headingFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
  },
  libraryInfo: {
    hours: [
      { label: 'Monday – Friday', time: '09:00 AM – 05:30 PM' },
      { label: 'Examination Weeks (Mon – Fri)', time: '09:00 AM – 07:00 PM' },
      { label: 'Saturday (Working Days)', time: '09:30 AM – 04:00 PM' },
      { label: 'Sundays & Public Holidays', time: 'Closed' },
    ],
    borrowingLimits: [
      {
        category: 'M.Tech Students',
        maxBooks: 4,
        duration: '14 Days',
        notes: '1 renewal permitted if not reserved',
      },
      {
        category: 'MCA / M.Sc Students',
        maxBooks: 4,
        duration: '14 Days',
        notes: '1 renewal permitted if not reserved',
      },
      {
        category: 'PhD Research Scholars',
        maxBooks: 8,
        duration: '30 Days',
        notes: 'Includes reference & journal back-volume access',
      },
      {
        category: 'Faculty Members',
        maxBooks: 12,
        duration: '1 Semester',
        notes: 'Subject to annual stock verification',
      },
    ],
    rules: [
      'Carry your valid CUSAT student or staff identity card for entry, borrowing, and reading room access.',
      'Maintain strict silence inside the reading hall and keep mobile devices on silent mode at all times.',
      'Reference books, M.Tech/PhD dissertations, and current print periodicals are for in-library consultation only.',
      'Books must be returned or renewed on or before the due date to avoid overdue charges and clearance holds.',
      'Off-campus access to ONOS, Wiley, and subscribed databases is authenticated through your CUSAT IDP credentials.',
      'Submit a No-Dues Clearance request at the circulation desk prior to final semester project submission.',
    ],
    contact: {
      department: 'Department of Computer Science (DCS) Library',
      university: 'Cochin University of Science and Technology (CUSAT)',
      address: 'DCS Building, South Kalamassery, Thrikkakara, Kochi, Kerala – 682022',
      email: 'dcslibrary@cusat.ac.in',
      phone: '+91 484 257 7126',
      librarianName: 'Department Library Desk, DCS CUSAT',
    },
  },
};

export const DCS_KOHA_DEFAULT_RESOURCE: Omit<ResourceLinkItem, 'id'> = {
  title: 'DCS Library Koha ILS',
  description:
    'Koha open-source Integrated Library System for the Department of Computer Science Library (accessible on the CUSAT campus network).',
  url: 'http://172.16.65.240:8000/',
  imageUrl: '',
  category: 'CUSAT Portals',
  featured: false,
  order: 3,
  monogram: 'KH',
  motifStyle: 'catalog',
};

export const DEFAULT_RESOURCES: Omit<ResourceLinkItem, 'id'>[] = [
  {
    title: 'CUSAT University Library',
    description:
      'Main University Library gateway for central collections, e-resource policies, library memberships, and institutional services.',
    url: 'http://library.cusat.ac.in/',
    imageUrl: BUILTIN_IMAGE_PRESETS.universityLibrary,
    category: 'CUSAT Portals',
    featured: true,
    order: 1,
    monogram: 'UL',
    motifStyle: 'campus',
  },
  {
    title: 'CUSAT OPAC (Catalog Search)',
    description:
      'Online Public Access Catalog to check real-time book availability, call numbers, and departmental shelf locations across CUSAT.',
    url: 'http://opac.cusat.ac.in/',
    imageUrl: BUILTIN_IMAGE_PRESETS.opacCatalog,
    category: 'CUSAT Portals',
    featured: false,
    order: 2,
    monogram: 'OP',
    motifStyle: 'catalog',
  },
  DCS_KOHA_DEFAULT_RESOURCE,
  {
    title: 'CUSAT Union OPAC',
    description:
      'Unified multi-campus catalog searching holdings across all CUSAT departmental libraries and central collections simultaneously.',
    url: 'http://unionopac.cusat.ac.in/',
    imageUrl: '',
    category: 'CUSAT Portals',
    featured: false,
    order: 4,
    monogram: 'UO',
    motifStyle: 'catalog',
  },
  {
    title: 'CUSAT Official Website',
    description:
      'Official portal of Cochin University of Science and Technology for academic calendars, notifications, and departmental directories.',
    url: 'https://cusat.ac.in/',
    imageUrl: '',
    category: 'CUSAT Portals',
    featured: false,
    order: 4,
    monogram: 'CU',
    motifStyle: 'campus',
  },
  {
    title: 'Dyuthi (CUSAT Digital Repository)',
    description:
      'Institutional open-access archive housing CUSAT doctoral theses, faculty publications, conference papers, and rare manuscripts.',
    url: 'http://dyuthi.cusat.ac.in/',
    imageUrl: BUILTIN_IMAGE_PRESETS.digitalRepository,
    category: 'Theses & Repositories',
    featured: false,
    order: 5,
    monogram: 'DY',
    motifStyle: 'repository',
  },
  {
    title: 'CUSAT Remote Access (IDP)',
    description:
      'Single sign-on Identity Provider enabling students, scholars, and faculty to access subscribed e-journals from off-campus.',
    url: 'https://idp.cusat.ac.in/',
    imageUrl: '',
    category: 'CUSAT Portals',
    featured: false,
    order: 6,
    monogram: 'ID',
    motifStyle: 'network',
  },
  {
    title: 'CUSAT IRINS (Researcher Profiles)',
    description:
      'Indian Research Information Network System profiling CUSAT faculty publications, citation metrics, and research collaborations.',
    url: 'https://cusat.irins.org/',
    imageUrl: '',
    category: 'Theses & Repositories',
    featured: false,
    order: 7,
    monogram: 'IR',
    motifStyle: 'network',
  },
  {
    title: 'ONOS (One Nation One Subscription)',
    description:
      'Government of India nationwide portal granting seamless access to leading international peer-reviewed STEM and computing journals.',
    url: 'https://www.onos.gov.in/',
    imageUrl: BUILTIN_IMAGE_PRESETS.ejournalsResearch,
    category: 'E-Journals & Databases',
    featured: false,
    order: 8,
    monogram: 'ON',
    motifStyle: 'journals',
  },
  {
    title: 'Shodhganga (INFLIBNET Theses)',
    description:
      'National digital reservoir of full-text Indian PhD theses and dissertations hosted by INFLIBNET Centre.',
    url: 'https://shodhganga.inflibnet.ac.in/',
    imageUrl: '',
    category: 'Theses & Repositories',
    featured: false,
    order: 9,
    monogram: 'SG',
    motifStyle: 'repository',
  },
  {
    title: 'Wiley Online Library',
    description:
      'Multidisciplinary collection of peer-reviewed journals, reference works, and books in computer science, AI, and engineering.',
    url: 'http://onlinelibrary.wiley.com/',
    imageUrl: BUILTIN_IMAGE_PRESETS.ejournalsResearch,
    category: 'E-Journals & Databases',
    featured: false,
    order: 10,
    monogram: 'WL',
    motifStyle: 'journals',
  },
  {
    title: 'DELNET Discovery Portal',
    description:
      'Developing Library Network union catalog and inter-library loan gateway spanning thousands of academic libraries.',
    url: 'https://discovery1.delnet.in/',
    imageUrl: '',
    category: 'E-Journals & Databases',
    featured: false,
    order: 11,
    monogram: 'DL',
    motifStyle: 'network',
  },
  {
    title: 'EPWRF India Time Series',
    description:
      'Comprehensive socio-economic, statistical, and macroeconomic time-series database for data science and policy research.',
    url: 'http://www.epwrfits.in/',
    imageUrl: '',
    category: 'E-Journals & Databases',
    featured: false,
    order: 12,
    monogram: 'EP',
    motifStyle: 'data',
  },
  {
    title: 'Manupatra',
    description:
      'Legal research and cyber-law database covering statutory frameworks, IT Act jurisprudence, and intellectual property law.',
    url: 'https://www.manupatrafast.in/',
    imageUrl: '',
    category: 'E-Journals & Databases',
    featured: false,
    order: 13,
    monogram: 'MP',
    motifStyle: 'legal',
  },
  {
    title: 'NotNul (Academic e-Books)',
    description:
      'Digital e-book and courseware platform providing Indian and international academic textbooks for instant online reading.',
    url: 'https://notnul.com/',
    imageUrl: BUILTIN_IMAGE_PRESETS.academicEbooks,
    category: 'E-Books & Research',
    featured: false,
    order: 14,
    monogram: 'NN',
    motifStyle: 'ebooks',
  },
];

export const DEFAULT_NOTICES: Omit<NoticeItem, 'id'>[] = [
  {
    title: 'End-Semester Reading Room Extended Timings',
    content:
      'To support M.Tech, MCA, and M.Sc students during university examinations, the DCS Library reading room will remain open until 07:00 PM on all working weekdays.',
    date: '2026-11-28',
    pinned: true,
    category: 'Timings',
  },
  {
    title: 'New Arrivals: Machine Learning, Distributed Systems & Cybersecurity Titles',
    content:
      '42 new print reference editions spanning Deep Learning Systems, Cryptography, and Quantum Computing have been cataloged in CUSAT OPAC and placed on the New Arrivals shelf.',
    date: '2026-11-22',
    pinned: true,
    category: 'New Arrivals',
  },
  {
    title: 'Off-Campus Access via CUSAT IDP & ONOS Portal',
    content:
      'Research scholars and postgraduate students can access ONOS journals and Wiley Online Library remotely using their official @cusat.ac.in institutional credentials via idp.cusat.ac.in.',
    date: '2026-11-14',
    pinned: false,
    category: 'E-Resources',
  },
  {
    title: 'M.Tech & MCA Final Project Dissertation Submission Guidelines',
    content:
      'Hardbound project reports and soft-copy archival deposits for Dyuthi must follow the approved DCS formatting stylesheet before requesting library No-Dues clearance.',
    date: '2026-11-04',
    pinned: false,
    category: 'Academic',
  },
];

export const DEFAULT_ARCHIVES: Omit<DepartmentArchiveItem, 'id'>[] = [
  {
    title: 'M.Tech / MCA / M.Sc Previous Question Papers',
    description:
      'Semester-wise question paper archive for Computer Science core courses, electives, and specialization streams.',
    url: 'http://dyuthi.cusat.ac.in/',
    category: 'Question Papers',
    updatedLabel: 'Updated Nov 2026',
    order: 1,
  },
  {
    title: 'DCS PhD Theses & M.Tech Project Reports',
    description:
      'Curated index of completed doctoral dissertations and postgraduate project theses archived in Dyuthi.',
    url: 'http://dyuthi.cusat.ac.in/',
    category: 'Project Reports',
    updatedLabel: '2015 – 2026 Collection',
    order: 2,
  },
  {
    title: 'New Arrivals & Departmental Book Catalog',
    description:
      'Browse recently acquired computer science textbooks, monographs, and reference handbooks in CUSAT OPAC.',
    url: 'http://opac.cusat.ac.in/',
    category: 'New Arrivals',
    updatedLabel: 'Autumn 2026 Batch',
    order: 3,
  },
  {
    title: 'DCS Faculty Research & Publication Index',
    description:
      'Explore peer-reviewed journal articles, funded projects, and researcher profiles from the Department of Computer Science.',
    url: 'https://cusat.irins.org/',
    category: 'Research Output',
    updatedLabel: 'Synced via IRINS',
    order: 4,
  },
];

export const DEFAULT_NEW_BOOKS: Omit<NewBookItem, 'id'>[] = [
  {
    title: 'Artificial Intelligence: A Modern Approach',
    author: 'Stuart Russell & Peter Norvig',
    category: 'Artificial Intelligence',
    edition: '4th Edition · Pearson',
    callNumber: '006.3 RUS',
    addedDate: '2026-12-04',
    summary:
      'Definitive reference covering intelligent agents, probabilistic reasoning, multi-agent systems, and modern foundation models.',
    coverImageUrl: BUILTIN_IMAGE_PRESETS.bookAiModern,
    catalogUrl: 'http://172.16.65.240:8000/',
    order: 1,
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Distributed Systems',
    edition: 'Revised Ed. · O’Reilly',
    callNumber: '005.74 KLE',
    addedDate: '2026-12-02',
    summary:
      'Deep architectural analysis of storage engines, replication, consensus protocols, and reliable stream processing at scale.',
    coverImageUrl: BUILTIN_IMAGE_PRESETS.bookDataSystems,
    catalogUrl: 'http://172.16.65.240:8000/',
    order: 2,
  },
  {
    title: 'Deep Learning: Foundations and Concepts',
    author: 'Christopher M. Bishop & Hugh Bishop',
    category: 'Machine Learning',
    edition: '1st Edition · Springer',
    callNumber: '006.31 BIS',
    addedDate: '2026-11-29',
    summary:
      'Rigorous mathematical synthesis of transformers, diffusion models, graph neural networks, and modern representation learning.',
    coverImageUrl: BUILTIN_IMAGE_PRESETS.bookDeepLearning,
    catalogUrl: 'http://172.16.65.240:8000/',
    order: 3,
  },
  {
    title: 'Cryptography and Network Security',
    author: 'William Stallings',
    category: 'Cybersecurity',
    edition: '8th Edition · Pearson',
    callNumber: '005.82 STA',
    addedDate: '2026-11-25',
    summary:
      'Comprehensive treatment of post-quantum lattice cryptography, TLS 1.3, zero-trust architecture, and protocol verification.',
    coverImageUrl: BUILTIN_IMAGE_PRESETS.bookCybersecurity,
    catalogUrl: 'http://172.16.65.240:8000/',
    order: 4,
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Cormen, Leiserson, Rivest & Stein',
    category: 'Algorithms & Theory',
    edition: '4th Edition · MIT Press',
    callNumber: '005.1 COR',
    addedDate: '2026-11-21',
    summary:
      'Foundational graduate compendium covering graph algorithms, amortized analysis, randomized structures, and complexity theory.',
    coverImageUrl: BUILTIN_IMAGE_PRESETS.bookAlgorithms,
    catalogUrl: 'http://172.16.65.240:8000/',
    order: 5,
  },
];
