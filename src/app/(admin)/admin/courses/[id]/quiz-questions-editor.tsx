"use client";

import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateQuizQuestion, useDeleteQuizQuestion } from "@/features/courses/admin-hooks";
import type { QuestionInput } from "@/features/courses/admin-api";
import type { AdminQuizQuestion, QuestionType } from "@/features/courses/types";

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: "Multiple choice",
  short_answer: "Short answer",
};

type QuestionFormValues = {
  questionType: QuestionType;
  prompt: string;
  options: { text: string }[];
  correctOptionIndex: number;
  correctAnswer: string;
};

const DEFAULT_VALUES: QuestionFormValues = {
  questionType: "multiple_choice",
  prompt: "",
  options: [{ text: "" }, { text: "" }],
  correctOptionIndex: 0,
  correctAnswer: "",
};

function QuestionRow({ question, courseId }: { question: AdminQuizQuestion; courseId: string }) {
  const deleteQuestion = useDeleteQuizQuestion(courseId);

  return (
    <div className="flex items-start justify-between gap-3 rounded-md border border-border p-3 text-sm">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">{question.prompt}</span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {QUESTION_TYPE_LABELS[question.question_type]}
          </span>
        </div>
        {question.question_type === "multiple_choice" ? (
          <ul className="space-y-0.5 text-muted-foreground">
            {question.options?.map((option) => (
              <li key={option.id} className={option.isCorrect ? "text-primary" : undefined}>
                {option.isCorrect ? "✓ " : "– "}
                {option.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Correct answer: {question.correct_answer}</p>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          if (!window.confirm("Delete this question?")) return;
          deleteQuestion.mutate(question.id, { onError: (err) => toast.error(err.message) });
        }}
      >
        Delete
      </Button>
    </div>
  );
}

export function QuizQuestionsEditor({
  lessonId,
  courseId,
  questions,
}: {
  lessonId: string;
  courseId: string;
  questions: AdminQuizQuestion[];
}) {
  const createQuestion = useCreateQuizQuestion(courseId);
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuestionFormValues>({ defaultValues: DEFAULT_VALUES });
  const { fields, append, remove } = useFieldArray({ control, name: "options" });
  const questionType = useWatch({ control, name: "questionType" });

  async function onSubmit(values: QuestionFormValues) {
    const input: QuestionInput =
      values.questionType === "multiple_choice"
        ? {
            questionType: "multiple_choice",
            prompt: values.prompt,
            options: values.options.map((option, index) => ({
              text: option.text,
              isCorrect: index === Number(values.correctOptionIndex),
            })),
            position: questions.length,
          }
        : {
            questionType: "short_answer",
            prompt: values.prompt,
            correctAnswer: values.correctAnswer,
            position: questions.length,
          };

    try {
      await createQuestion.mutateAsync({ lessonId, input });
      reset(DEFAULT_VALUES);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save question");
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-dashed border-border p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Quiz questions
      </p>

      {questions.length > 0 && (
        <div className="space-y-2">
          {questions
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((question) => (
              <QuestionRow key={question.id} question={question} courseId={courseId} />
            ))}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <div>
            <Textarea
              placeholder="Question prompt"
              rows={2}
              {...register("prompt", { required: true, minLength: 2 })}
            />
            {errors.prompt && <p className="text-sm text-destructive">Enter a prompt (min 2 characters)</p>}
          </div>
          <Controller
            control={control}
            name="questionType"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {QUESTION_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {questionType === "multiple_choice" ? (
          <div className="space-y-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <input
                  type="radio"
                  value={index}
                  defaultChecked={index === 0}
                  className="size-4 accent-primary"
                  aria-label={`Mark option ${index + 1} correct`}
                  {...register("correctOptionIndex", { valueAsNumber: true })}
                />
                <Input
                  placeholder={`Option ${index + 1}`}
                  {...register(`options.${index}.text`, { required: true })}
                />
                {fields.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      remove(index);
                      setValue("correctOptionIndex", 0);
                    }}
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
            {fields.length < 6 && (
              <Button type="button" variant="secondary" size="sm" onClick={() => append({ text: "" })}>
                Add option
              </Button>
            )}
          </div>
        ) : (
          <Input placeholder="Correct answer" {...register("correctAnswer", { required: true })} />
        )}

        <Button type="submit" variant="secondary" size="sm" disabled={isSubmitting}>
          Add question
        </Button>
      </form>
    </div>
  );
}
