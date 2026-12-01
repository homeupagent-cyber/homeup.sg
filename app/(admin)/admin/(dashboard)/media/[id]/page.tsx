import { MediaListingView } from "@/components/media/MediaListingView";

export const metadata = {
  title: "Media Library | HomeUp Admin",
  robots: { index: false, follow: false },
};

export default function AdminMediaListingPage({ params }: { params: { id: string } }) {
  return <MediaListingView listingId={params.id} backHref="/admin/media" />;
}
