import type { Lang } from "./i18n";
import { QUIZ_BANK_A } from "./priceQuizBankA";
import { QUIZ_BANK_B } from "./priceQuizBankB";

export interface PriceQuizItem {
  id: string;
  place: string;
  question: string;
  options: [string, string, string];
  correctIdx: 0 | 1 | 2;
  note: string;
}

export const ALL_RAW_QUIZ = [...QUIZ_BANK_A, ...QUIZ_BANK_B];

export function getFullPriceQuiz(lang: Lang): PriceQuizItem[] {
  return ALL_RAW_QUIZ.map((q) => ({
    id: q.id,
    correctIdx: q.correctIdx,
    ...(lang === "sr" ? q.sr : q.en),
  }));
}
