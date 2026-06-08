"use client";

import { useState, useTransition } from "react";
import { CheckCircle, XCircle, Brain, Salad, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { GetTodayQuiz200QuestionsItem } from "@/app/_lib/api/fetch-generated";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

interface AnswerResult {
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
}

interface QuizCardProps {
  questions: GetTodayQuiz200QuestionsItem[];
}

export function QuizCard({ questions: initialQuestions }: QuizCardProps) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const firstUnanswered = initialQuestions.findIndex((q) => !q.alreadyAnswered);
    return firstUnanswered === -1 ? initialQuestions.length : firstUnanswered;
  });
  const [isPending, startTransition] = useTransition();

  const isComplete = currentIndex >= questions.length;
  const currentQuestion = questions[currentIndex];

  const handleAnswer = (selectedIndex: number) => {
    if (!currentQuestion || currentQuestion.alreadyAnswered || isPending) return;

    startTransition(async () => {
      const response = await fetch(`${apiUrl}/quiz/answer`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: currentQuestion.id, selectedIndex }),
      });

      if (!response.ok) return;

      const result: AnswerResult = await response.json();

      setQuestions((prev) =>
        prev.map((q, i) =>
          i === currentIndex
            ? {
                ...q,
                alreadyAnswered: true,
                selectedIndex,
                isCorrect: result.isCorrect,
                correctIndex: result.correctIndex,
                explanation: result.explanation,
              }
            : q
        )
      );
    });
  };

  const handleNext = () => {
    setCurrentIndex((prev) => prev + 1);
  };

  if (isComplete) {
    const correctCount = questions.filter((q) => q.isCorrect).length;
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center">
        <div className="flex items-center justify-center rounded-full bg-primary/10 p-4">
          <Trophy className="size-8 text-primary" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-heading text-base font-semibold text-foreground">
            Quiz concluído!
          </p>
          <p className="text-sm text-muted-foreground">
            Você acertou{" "}
            <span className="font-semibold text-primary">{correctCount}</span>{" "}
            de {questions.length} perguntas
          </p>
        </div>
      </div>
    );
  }

  const categoryLabel = currentQuestion.category === "NUTRITION" ? "Nutrição" : "Treino";
  const CategoryIcon = currentQuestion.category === "NUTRITION" ? Salad : Brain;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center rounded-full bg-primary/10 p-2">
          <CategoryIcon className="size-4 text-primary" />
        </div>
        <span className="font-heading text-xs font-semibold text-primary uppercase tracking-wide">
          {categoryLabel}
        </span>
        <span className="ml-auto font-heading text-xs text-muted-foreground">
          {currentIndex + 1}/{questions.length}
        </span>
      </div>

      <div className="flex gap-1">
        {questions.map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i < currentIndex ? "bg-primary" : i === currentIndex ? "bg-primary/40" : "bg-muted"
            )}
          />
        ))}
      </div>

      <p className="font-heading text-sm font-semibold leading-snug text-foreground">
        {currentQuestion.question}
      </p>

      <div className="flex flex-col gap-2">
        {currentQuestion.options.map((option, index) => {
          const isSelected = currentQuestion.selectedIndex === index;
          const isCorrect = currentQuestion.correctIndex === index;
          const showResult = currentQuestion.alreadyAnswered;

          return (
            <button
              key={index}
              onClick={() => handleAnswer(index)}
              disabled={currentQuestion.alreadyAnswered || isPending}
              className={cn(
                "rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors",
                !showResult &&
                  "border-border bg-secondary text-foreground hover:border-primary/50 hover:bg-primary/5",
                showResult && isCorrect &&
                  "border-primary bg-primary/10 text-primary",
                showResult && isSelected && !isCorrect &&
                  "border-destructive bg-destructive/10 text-destructive",
                showResult && !isSelected && !isCorrect &&
                  "border-border bg-secondary text-muted-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    !showResult && "bg-background text-muted-foreground",
                    showResult && isCorrect && "bg-primary text-primary-foreground",
                    showResult && isSelected && !isCorrect && "bg-destructive text-destructive-foreground",
                    showResult && !isSelected && !isCorrect && "bg-muted text-muted-foreground"
                  )}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </span>
            </button>
          );
        })}
      </div>

      {currentQuestion.alreadyAnswered && (
        <>
          <div className="flex items-center gap-1">
            {currentQuestion.isCorrect ? (
              <CheckCircle className="size-4 text-primary" />
            ) : (
              <XCircle className="size-4 text-destructive" />
            )}
            <span
              className={cn(
                "font-heading text-xs font-semibold",
                currentQuestion.isCorrect ? "text-primary" : "text-destructive"
              )}
            >
              {currentQuestion.isCorrect ? "Correto!" : "Incorreto"}
            </span>
          </div>

          {currentQuestion.explanation && (
            <div className="rounded-xl bg-muted px-4 py-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          <Button onClick={handleNext} className="w-full">
            {currentIndex + 1 < questions.length ? "Próxima pergunta" : "Ver resultado"}
          </Button>
        </>
      )}

      {isPending && (
        <p className="text-center text-xs text-muted-foreground">Enviando...</p>
      )}
    </div>
  );
}
