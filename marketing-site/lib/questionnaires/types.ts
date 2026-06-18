export type QuestionType = "text" | "textarea" | "radio" | "checkbox";

export interface OptionItem {
  value: string;
  label: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  help?: string;
  required?: boolean;
  options?: OptionItem[];
  allowOther?: boolean;
  otherLabel?: string;
  maxSelect?: number;
  minSelect?: number;
  textareaSize?: "normal" | "tall";
  placeholder?: string;
}

export interface Section {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  opener?: string;
  questions: Question[];
}

export interface Recipient {
  name: string;
  email?: string;
  role?: string;
  industry?: string;
}

export interface Intro {
  eyebrow: string;
  title: string;
  titleHighlight?: string;
  lede: string[];
  estimatedMinutes: string;
}

export interface Closing {
  title: string;
  message: string;
}

export interface Questionnaire {
  slug: string;
  createdAt: string;
  recipient: Recipient;
  intro: Intro;
  sections: Section[];
  closing?: Closing;
}

export type SubmittedAnswer =
  | { type: "text"; value: string }
  | { type: "textarea"; value: string }
  | { type: "radio"; value: string; other?: string }
  | { type: "checkbox"; values: string[]; other?: string };

export interface SubmissionPayload {
  slug: string;
  recipient: Recipient;
  answers: Record<string, SubmittedAnswer>;
  startedAt: string;
  submittedAt: string;
  honeypot?: string;
}
