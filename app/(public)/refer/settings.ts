/**
 * ============================================================================
 *  REFER PAGE SETTINGS  (homeup.sg/refer)
 * ============================================================================
 *
 *  This is the only file you need to edit to change the refer page's content.
 *  Everything else (layout, colours, spacing) lives in page.tsx and should not
 *  need touching.
 *
 *  How to edit:
 *  - Change only the text inside the quote marks "like this".
 *  - Keep the quote marks, and the comma at the end of each line.
 *  - true / false values have no quote marks.
 *  - After you save and the change is pushed, Vercel rebuilds the page.
 *
 *  What each item does:
 *
 *  1. VIDEO
 *     videoUrl: paste the YouTube link here, for example
 *     "https://youtu.be/AbCdEfGhIjK" or "https://www.youtube.com/watch?v=AbCdEfGhIjK".
 *     Leave it as "" (empty) to show the dark placeholder with the play button.
 *
 *  2. WHATSAPP MESSAGE
 *     shareMessage: the message your client's friend receives. Plain text only.
 *     homeupWhatsAppNumber: HomeUP's number, digits only, with 65 in front.
 *     homeupPrefill: the text that appears ready-typed when the friend taps
 *     the HomeUP link inside the message. The code adds the link and all the
 *     web encoding for you, so never paste %20-style codes in here.
 *
 *  3. THE LOBANG NUMBERS
 *     typicalCommission, homeupFee, friendKeeps and lobangCaption.
 *     Update all three numbers together so the sum still adds up.
 *
 *  4. STATS
 *     The three "Your friend is in good hands" figures and their labels.
 *
 *  5. MARKETING BOOST SWITCH
 *     showMarketingBoost: true shows "A marketing boost ..." in the green
 *     reward box and in the thank-you terms. Set it to false to hide both.
 *
 *  6. AGENCY LICENCE NUMBER
 *     agencyLicenceNo: leave as "" to show the [licence no.] placeholder.
 * ============================================================================
 */

export const referSettings = {
  /* 1. VIDEO ------------------------------------------------------------- */
  videoUrl: "",
  videoTitle: "Share the lobang: a message from Tong Boon",

  /* 2. WHATSAPP MESSAGE ---------------------------------------------------- */
  shareMessage:
    "Eh, lobang for you! I used HomeUP and only paid a fixed fee, saved a lot compared with 2%. They do a free 30-min Save & Upgrade Check and tell you straight: upgrade now, wait, or don't. No pressure one. If keen, mention my name when you message them:",
  homeupWhatsAppNumber: "6580877015",
  homeupPrefill: "Hi HomeUP, I'd like a Save & Upgrade Check. Referred by: ",

  /* 3. THE LOBANG NUMBERS -------------------------------------------------- */
  typicalCommission: "$17,440",
  homeupFee: "$2,179",
  friendKeeps: "$15,261",
  lobangCaption:
    "On an $800,000 HDB sale, both including 9% GST. Buying a resale condo or new launch through us? Your friend pays us $0.",

  /* 4. STATS ----------------------------------------------------------------- */
  stats: [
    { value: "1,000+", label: "lifetime transactions" },
    { value: "4.9 / 5", label: "Google rating, 126 reviews" },
    {
      value: "#1",
      label: "in Singapore, private resale buyer-represented, 2025 (CEA records)",
    },
  ],

  /* 5. MARKETING BOOST SWITCH (waiting on compliance approval) -------------- */
  showMarketingBoost: true,

  /* 6. AGENCY LICENCE NUMBER ------------------------------------------------- */
  agencyLicenceNo: "",
};

/* ----------------------------------------------------------------------------
 * Below this line is code. No need to edit.
 * ------------------------------------------------------------------------- */

/** Web-encodes text, including apostrophes, which some apps cut links at. */
function encode(text: string): string {
  return encodeURIComponent(text).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

/**
 * The link both "Share the lobang" buttons open. The HomeUP link sits inside
 * the friend's message, so it is encoded once on its own and then again as
 * part of the message.
 */
export function buildShareHref(): string {
  const s = referSettings;
  const homeupLink = `https://wa.me/${s.homeupWhatsAppNumber}?text=${encode(s.homeupPrefill)}`;
  return `https://wa.me/?text=${encode(`${s.shareMessage} ${homeupLink}`)}`;
}

/** Pulls the 11-character video ID out of any common YouTube link. */
export function youTubeIdFrom(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}
