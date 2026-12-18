export type PostKind = 'article' | 'tutorial' | 'news';

export type PostCategory =
  | 'Engineering'
  | 'Tutorials'
  | 'Deep Dives'
  | 'Opinion'
  | (string & {});

export type TutorialDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface TutorialSeries {
  name: string;
  part: number;
  total: number;
}

export interface Post {
  slug: string;
  title: string;
  summary: string;
  kind: PostKind;
  category: PostCategory;
  tags: string[];
  publishedAt: string; // ISO YYYY-MM-DD
  readingTime: string;
  featured?: boolean;
  coverImage?: string;
  coverCaption?: string;
  coverGradient: string;
  // Tutorial-specific fields
  difficulty?: TutorialDifficulty;
  stack?: string[];
  series?: TutorialSeries;
  // News-specific fields
  externalUrl?: string;
  sourceName?: string;
  // Markdown content
  content: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  location: string;
  notes?: string;
}

export interface PublicationItem {
  kind: 'Journal Article' | 'Conference Paper';
  year: string;
  title: string;
  venue: string;
  authors?: string;
  doi: string;
  url: string;
}

export interface ProjectItem {
  name: string;
  year: string;
  stack: string[];
  description: string;
  url: string;
  metrics: string;
}

export interface ExpertiseArea {
  title: string;
  description: string;
  topics: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
  details: string;
}

export interface ProfileData {
  name: string;
  publicationName: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  cvPath: string;
  portraitImage: string;
  heroImage: string;
  aboutHeadline: string;
  tagline: string;
  heroSummary: string;
  shortBio: string;
  fullBio: string[];
  aboutMarkdown: string;
  interests: string[];
  languages: string[];
  expertise: ExpertiseArea[];
  experience: ExperienceItem[];
  education: EducationItem[];
  publications: PublicationItem[];
  projects: ProjectItem[];
  skillGroups: SkillGroup[];
  certifications: CertificationItem[];
  socials: {
    label: string;
    href: string;
    handle: string;
  }[];
}
