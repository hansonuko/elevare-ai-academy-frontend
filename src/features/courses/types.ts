export type Track = "web_dev" | "app_dev" | "full_ai_stack";
export type ContentType = "video" | "text" | "quiz";
export type QuestionType = "multiple_choice" | "short_answer";

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  track: Track;
  price_ngn: number;
  is_published?: boolean;
  created_at?: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

/** Student-facing question — never carries the correct answer. */
export interface QuizQuestion {
  id: string;
  question_type: QuestionType;
  prompt: string;
  options: QuizOption[] | null;
  position: number;
}

/** Admin-facing question — includes the correct answer, for authoring/editing. */
export interface AdminQuizQuestion {
  id: string;
  question_type: QuestionType;
  prompt: string;
  options: (QuizOption & { isCorrect: boolean })[] | null;
  correct_answer: string | null;
  position: number;
}

export interface Lesson {
  id: string;
  title: string;
  content_type: ContentType;
  cloudinary_asset_id: string | null;
  content_md: string | null;
  duration_seconds: number | null;
  position: number;
  quiz_questions?: QuizQuestion[];
}

/** Admin-facing lesson — questions include correct answers, for authoring/editing. */
export type AdminLesson = Omit<Lesson, "quiz_questions"> & { quiz_questions?: AdminQuizQuestion[] };

export interface Module {
  id: string;
  title: string;
  position: number;
  lessons: Lesson[];
}

export interface CourseDetail extends Course {
  modules: Module[];
}

export interface LessonProgressResult {
  progress: { id: string; lesson_id: string; completed_at: string | null; quiz_score: number | null };
  certificate: { id: string; verification_code: string } | null;
}

export interface QuizAnswerResult {
  questionId: string;
  isCorrect: boolean;
  correctOptionId?: string;
  correctAnswer?: string;
}

export interface QuizSubmitResult extends LessonProgressResult {
  results: QuizAnswerResult[];
}

export type QuizAnswerInput =
  | { questionId: string; optionId: string }
  | { questionId: string; answerText: string };

export interface CourseProgress {
  completedLessonIds: string[];
  totalLessons: number;
}

/** The body of GET /courses/:slug's 402 response — a priced course with no paid enrollment. */
export interface PaymentRequiredInfo {
  error: "payment_required";
  courseId: string;
  title: string;
  priceNgn: number;
}
