import Link from "next/link";
import { CoursePlayer } from "./course-player";

export default async function CoursePlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/courses" className="text-sm text-muted-foreground hover:text-foreground">
        ← All courses
      </Link>
      <CoursePlayer slug={slug} />
    </div>
  );
}
