export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  techStack: string[];
  githubUrl?: string | null;
  liveUrl?: string | null;
  order: number;
}

export interface Skill {
  id: string;
  name: string;
  percentage: number;
  category: string;
  order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  published: boolean;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactFormInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}
