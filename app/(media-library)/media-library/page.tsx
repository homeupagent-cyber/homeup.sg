import { MarketingLogin } from "@/components/media/MarketingLogin";
import { MarketingShell } from "@/components/media/MarketingShell";
import { MediaLibraryGrid } from "@/components/media/MediaLibraryGrid";
import { getMediaAccess } from "@/lib/media/server";

export default async function MarketingMediaPage() {
  const access = await getMediaAccess();
  if (!access) return <MarketingLogin />;

  return (
    <MarketingShell showSignOut={access === "marketing"}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 sm:text-2xl">Media Library</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Photos and details of HomeUP listings, including sold units. Sold prices and dates appear only where the
            seller has agreed.
          </p>
        </div>
        <MediaLibraryGrid detailBase="/media-library" view="marketing" />
      </div>
    </MarketingShell>
  );
}
