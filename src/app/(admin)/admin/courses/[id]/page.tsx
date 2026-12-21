import Link from "next/link";
import { CourseEditor } from "./course-editor";

export default async function AdminCourseEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/courses" className="text-sm text-muted-foreground hover:text-foreground">
          ← All courses
        </Link>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Edit course</h1>
      </div>
      <CourseEditor courseId={id} />
    </div>
  );
}
