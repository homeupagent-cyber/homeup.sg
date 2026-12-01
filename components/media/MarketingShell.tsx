"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { HomeUpLogo } from "@/components/ui/HomeUpLogo";

export function MarketingShell({ children, showSignOut }: { children: React.ReactNode; showSignOut: boolean }) {
  const router = useRouter();

  async function signOut() {
    await fetch("/api/media/session", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/media-library" className="flex items-center gap-2">
            <HomeUpLogo variant="wordmark" className="h-6 w-auto sm:h-7" />
            <span className="text-sm font-medium text-neutral-500">Media Library</span>
          </Link>
          {showSignOut && (
            <Button variant="outline" size="sm" onClick={signOut}>
              Sign out
            </Button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
