import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { listPublicCourses } from "@/features/courses/public-api";
import type { Track } from "@/features/courses/types";

export const metadata: Metadata = {
  title: "Course catalog | Elevare AI Academy",
  description:
    "Browse AI web & app development courses at Elevare AI Academy. Learn, invite, and earn a commission on every paid referral.",
};

const TRACK_LABELS: Record<Track, string> = {
  web_dev: "Web dev",
  app_dev: "App dev",
  full_ai_stack: "Full AI stack",
};

function formatNaira(amountNgn: number) {
  return `₦${amountNgn.toLocaleString()}`;
}

export default async function PublicCourseCatalogPage() {
  const courses = await listPublicCourses();

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link
          href="/"
          className="font-display text-xl font-semibold tracking-tight"
        >
          Elevare <span className="text-primary">AI Academy</span>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-6 sm:px-10">
        <section className="mx-auto max-w-3xl py-12 text-center sm:py-16">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            Learn AI web & app development.{" "}
            <span className="text-primary">Get paid for who you bring.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground text-balance">
            Every course below comes with a referral link. Share it, and every paid signup
            earns you a withdrawable commission.
          </p>
        </section>

        <section className="mx-auto max-w-5xl pb-24">
          {courses.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">
              No courses are published yet. Check back soon.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <Card key={course.id} className="flex h-full flex-col">
                  <CardHeader>
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">
                      {TRACK_LABELS[course.track]}
                    </p>
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {course.description}
                    </p>
                  </CardContent>
                  <CardFooter className="flex items-center justify-between">
                    <span className="font-display text-lg font-semibold">
                      {formatNaira(course.price_ngn)}
                    </span>
                    <Button size="sm" asChild>
                      <Link href="/signup">
                        Enroll <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground sm:px-10">
        © Elevare AI Academy. All rights reserved.
      </footer>
    </div>
  );
}
