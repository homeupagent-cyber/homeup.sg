import { MediaLibraryGrid } from "@/components/media/MediaLibraryGrid";

export const metadata = {
  title: "Media Library | HomeUp Admin",
  robots: { index: false, follow: false },
};

export default function AdminMediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 sm:text-2xl">Media Library</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Photos and details of every listing, kept after it leaves PropertyGuru, for sold videos and other
          marketing.
        </p>
      </div>
      <MediaLibraryGrid detailBase="/admin/media" />
    </div>
  );
}
