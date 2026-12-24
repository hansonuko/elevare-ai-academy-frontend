import Link from "next/link";
import { ArrowRight, Users, Wallet, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatTile } from "@/components/stat-tile";
import { HeroReveal } from "@/components/hero-reveal";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="font-display text-xl font-semibold tracking-tight">
          Elevare <span className="text-primary">AI Academy</span>
        </span>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="ghost" asChild>
            <Link href="/courses">Courses</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-6 sm:px-10">
        <HeroReveal>
          <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 py-16 text-center sm:py-24">
            <p className="rounded-full border border-border bg-secondary/60 px-4 py-1.5 text-sm text-secondary-foreground">
              Learn. Invite. Earn. Build real projects with your team.
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Train in AI web & app development.{" "}
              <span className="text-primary">Get paid for who you bring with you.</span>
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-balance">
              Every student gets a personal invite link. Every paid referral earns a
              withdrawable commission. Your direct referrals become your project team, with
              a shared room to build together.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Start learning <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#how-it-works">See how referrals work</Link>
              </Button>
            </div>
          </section>
        </HeroReveal>

        <section
          id="how-it-works"
          aria-label="Example dashboard preview (demo data)"
          className="mx-auto grid max-w-4xl gap-4 pb-24 sm:grid-cols-3"
        >
          <StatTile
            label="Course progress"
            value={68}
            suffix="%"
            icon={<GraduationCap className="size-5" />}
          />
          <StatTile
            label="Direct referrals"
            value={12}
            icon={<Users className="size-5" />}
          />
          <StatTile
            label="Wallet balance"
            value={184500}
            prefix="₦"
            accent="gold"
            icon={<Wallet className="size-5" />}
          />
        </section>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground sm:px-10">
        © Elevare AI Academy. All rights reserved.
      </footer>
    </div>
  );
}
