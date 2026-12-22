import { DONATION_GAP_DAYS } from "./constants";

export interface QuizQuestion {
  id: "age" | "weight" | "lastDonation" | "health" | "tattoo";
  text: string;
  // the answer that lets you donate
  pass: boolean;
  // shown when the answer doesn't pass
  reason: string;
  retry: string | null;
}

export const QUIZ: QuizQuestion[] = [
  {
    id: "age",
    text: "Are you between 18 and 65 years old?",
    pass: true,
    reason: "Donors usually need to be between 18 and 65.",
    retry: null,
  },
  {
    id: "weight",
    text: "Do you weigh at least 50 kg?",
    pass: true,
    reason: "A donor needs to weigh at least 50 kg so giving blood is safe for you.",
    retry: null,
  },
  {
    id: "lastDonation",
    text: `Was your last blood donation more than ${DONATION_GAP_DAYS} days ago, or have you never given?`,
    pass: true,
    reason: `Your body needs about ${DONATION_GAP_DAYS} days to rebuild red cells after a donation.`,
    retry: `Try again once ${DONATION_GAP_DAYS} days have passed since your last donation.`,
  },
  {
    id: "health",
    text: "Are you feeling well today, with no fever, cold or infection?",
    pass: true,
    reason: "It's best to give only when you feel completely well.",
    retry: "Try again a few days after you feel fully well.",
  },
  {
    id: "tattoo",
    text: "Have you had a tattoo or a piercing in the last 6 months?",
    pass: false,
    reason: "After a new tattoo or piercing, blood banks ask you to wait 6 months.",
    retry: "Try again 6 months after the tattoo or piercing.",
  },
];

export const QUIZ_NOTE = "General guide; the blood bank decides.";

export interface QuizResult {
  canDonate: boolean;
  title: string;
  reasons: string[];
  retryHint: string | null;
}

export function quizResult(answers: boolean[]): QuizResult {
  const failed = QUIZ.filter((q, i) => answers[i] !== undefined && answers[i] !== q.pass);
  if (!failed.length) {
    return {
      canDonate: true,
      title: "You can likely donate",
      reasons: ["Your answers match the usual rules for whole blood donors."],
      retryHint: null,
    };
  }
  const retry = failed.find((q) => q.retry)?.retry ?? null;
  // age and weight can't be fixed by waiting, so no "try again" when one of them failed
  const permanent = failed.some((q) => !q.retry);
  return {
    canDonate: false,
    title: permanent ? "Giving blood may not be right for you" : "Not today, but soon",
    reasons: failed.map((q) => q.reason),
    retryHint: permanent ? null : retry,
  };
}
