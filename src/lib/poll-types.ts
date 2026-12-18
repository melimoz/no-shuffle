export type PollOptionView = {
  id: string;
  label: string;
  detail: string;
  votes: number;
  pct: number;
};

export type PollView = {
  id: string;
  kicker: string;
  question: string;
  dek: string;
  total: number;
  mine: string | null;
  options: PollOptionView[];
};
