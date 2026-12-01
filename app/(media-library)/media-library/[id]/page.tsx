import { MarketingLogin } from "@/components/media/MarketingLogin";
import { MarketingShell } from "@/components/media/MarketingShell";
import { MediaListingView } from "@/components/media/MediaListingView";
import { getMediaAccess } from "@/lib/media/server";

export default async function MarketingMediaListingPage({ params }: { params: { id: string } }) {
  const access = await getMediaAccess();
  if (!access) return <MarketingLogin />;

  return (
    <MarketingShell showSignOut={access === "marketing"}>
      <MediaListingView listingId={params.id} backHref="/media-library" mode="marketing" />
    </MarketingShell>
  );
}
