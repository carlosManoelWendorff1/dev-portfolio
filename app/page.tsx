import PsxHome from "@/components/psx/PsxHome";
import { getPinnedRepos } from "@/lib/github";

export default async function Page() {
  const saves = await getPinnedRepos();
  return (
    <main className="h-dvh overflow-hidden bg-[var(--psx-bottom)]">
      <PsxHome saves={saves} />
    </main>
  );
}
