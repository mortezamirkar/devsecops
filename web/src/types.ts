export type ArticleMeta = {
  slug: string;
  path: string;
  title: string;
  pillar: string;
};

export type Article = ArticleMeta & {
  markdown: string;
};

export type ArticleProgress = {
  read?: boolean;
  checklistDone?: string[];
  quizScore?: number;
  quizTotal?: number;
  labStepsDone?: string[];
  updatedAt?: string;
};

export type Progress = {
  articles: Record<string, ArticleProgress>;
};

export type QuizQuestion = {
  id: string;
  type: "mcq" | "tf";
  prompt: string;
  choices: string[];
  answer: number;
  explain: string;
};

export type LabStep = {
  id: string;
  instruction: string;
  command?: string;
  expect?: string;
};

export type Practice = {
  slug: string;
  checklist: { id: string; text: string }[];
  quiz: QuizQuestion[];
  lab: {
    title: string;
    prereqs: string[];
    steps: LabStep[];
  } | null;
  stub?: boolean;
};

export type Curriculum = {
  modules: { id: string; title: string; slugs: string[] }[];
};
