type NominatimResult = {
  lat: string;
  lon: string;
  display_name: string;
};

/**
 * Nominatim asks for at most one request a second and refuses clients that burst.
 * A production build geocodes every listing page, several query variants each, from
 * several worker processes at once, so one refusal means every later request in that
 * build is refused too. Remember the refusal and stop asking for a while.
 *
 * OSM answers a refused client with HTTP 629, which is outside the 200 to 599 range
 * the Response constructor accepts. Next clones every fetch response for its request
 * dedup, so the clone throws a RangeError and `await fetch` rejects before we ever
 * see `response.status`. That is why a refusal arrives here as a thrown error rather
 * than a non-ok response, and why it used to show up as a bare
 * `RangeError: init["status"] must be in the range of 200 to 599, inclusive.`
 * repeated through the "Generating static pages" phase.
 */
const UNAVAILABLE_COOLDOWN_MS = 10 * 60 * 1000;
let unavailableUntil = 0;
let unavailableLogged = false;

function noteGeocoderUnavailable(reason: string): void {
  unavailableUntil = Date.now() + UNAVAILABLE_COOLDOWN_MS;
  if (unavailableLogged) return;
  unavailableLogged = true;
  console.warn(
    `geocode: Nominatim refused a request (${reason}). Skipping geocoding for the next ` +
      `${UNAVAILABLE_COOLDOWN_MS / 60000} minutes. Listing pages built from here on carry no map ` +
      `coordinates and no nearest-MRT walk time.`,
  );
}

async function geocodeQuery(query: string): Promise<{ lat: number; lng: number } | null> {
  if (Date.now() < unavailableUntil) return null;

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "sg");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "HomeUP/1.0 (homeup.sg listings nearby)",
        Accept: "application/json",
      },
      next: { revalidate: 86400 },
      signal: controller.signal,
    });

    if (!response.ok) {
      noteGeocoderUnavailable(`HTTP ${response.status}`);
      return null;
    }

    const results = (await response.json()) as NominatimResult[];
    const hit = results[0];
    if (!hit) return null;

    return { lat: Number(hit.lat), lng: Number(hit.lon) };
  } catch (error) {
    // Our own 10s timeout says nothing about the service, so it does not open the
    // circuit. Anything else (a refusal arriving as a RangeError, DNS, a reset) does.
    if (error instanceof Error && error.name === "AbortError") return null;
    noteGeocoderUnavailable(error instanceof Error ? `${error.name}: ${error.message}` : "fetch failed");
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function geocodeLocation(
  location: string,
  title?: string | null,
): Promise<{ lat: number; lng: number; resolvedQuery: string } | null> {
  const attempts = [
    location.includes("Singapore") ? location : `${location}, Singapore`,
    title ? `${title}, Singapore` : null,
    title && location !== title ? `${title} ${location}, Singapore` : null,
  ].filter((value, index, array): value is string => Boolean(value) && array.indexOf(value) === index);

  for (const query of attempts) {
    const coords = await geocodeQuery(query);
    if (coords) return { ...coords, resolvedQuery: query };
  }

  return null;
}
