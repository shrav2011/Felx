
export enum Language {
  JavaScript = 'javascript',
  Python = 'python',
  HTML = 'html',
  CSS = 'css',
  Cpp = 'cpp',
  PlainText = 'plaintext',
}

export interface FileData {
  id: string;
  name: string;
  language: Language;
  content: string;
}

export interface Project {
  id: string;
  name: string;
  files: FileData[];
}

export type Theme = 'light' | 'dark';

export interface Commit {
  id: string;
  message: string;
  timestamp: string;
}

// FIX: Added missing User interface.
export interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  isAdmin: boolean;
}