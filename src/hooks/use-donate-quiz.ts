"use client";

import { useState } from "react";
import { QUIZ, quizResult } from "@/lib/quiz";

// "Can I donate?": one question at a time, back and start over
export function useDonateQuiz() {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const total = QUIZ.length;
  const step = Math.min(answers.length, total);
  const done = answers.length >= total;

  return {
    questions: QUIZ,
    step,
    total,
    current: done ? null : QUIZ[step],
    answers,
    done,
    result: done ? quizResult(answers) : null,
    answer: (yes: boolean) => setAnswers((a) => (a.length >= total ? a : [...a, yes])),
    back: () => setAnswers((a) => a.slice(0, -1)),
    reset: () => setAnswers([]),
  };
}
