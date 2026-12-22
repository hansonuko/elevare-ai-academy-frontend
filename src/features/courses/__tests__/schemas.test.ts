import { describe, expect, it } from "vitest";
import { createQuestionSchema } from "../schemas";

describe("createQuestionSchema", () => {
  it("accepts a valid multiple-choice question", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "multiple_choice",
      prompt: "Pick one",
      options: [
        { text: "Wrong", isCorrect: false },
        { text: "Right", isCorrect: true },
      ],
      position: 0,
    });
    expect(result.success).toBe(true);
  });

  it("rejects a multiple-choice question with two correct options", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "multiple_choice",
      prompt: "Pick one",
      options: [
        { text: "A", isCorrect: true },
        { text: "B", isCorrect: true },
      ],
      position: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects a multiple-choice question with zero correct options", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "multiple_choice",
      prompt: "Pick one",
      options: [
        { text: "A", isCorrect: false },
        { text: "B", isCorrect: false },
      ],
      position: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects a multiple-choice question with only one option", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "multiple_choice",
      prompt: "Pick one",
      options: [{ text: "A", isCorrect: true }],
      position: 0,
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid short-answer question", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "short_answer",
      prompt: "Capital of France?",
      correctAnswer: "Paris",
      position: 0,
    });
    expect(result.success).toBe(true);
  });

  it("rejects a short-answer question with a blank correct answer", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "short_answer",
      prompt: "Capital of France?",
      correctAnswer: "   ",
      position: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown question type", () => {
    const result = createQuestionSchema.safeParse({
      questionType: "essay",
      prompt: "Explain yourself",
      position: 0,
    });
    expect(result.success).toBe(false);
  });
});
