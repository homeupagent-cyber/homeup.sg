import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  formatPressDuration,
  PressBadge,
  pressDateTimeAttr,
  pressProgrammeLine,
  PRESS_ACTION_LINK as ACTION_LINK,
  PRESS_INLINE_LINK as INLINE_LINK,
  PRESS_PROSE as PROSE,
  PRESS_SECTION_RULE as SECTION_RULE,
} from "@/components/sections/PressShared";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getAgentBySlug } from "@/lib/data/agents";
import {
  getPressOutletRecord,
  getPublishedPressEntries,
  getSyndicatedCopies,
  getSyndicationSource,
  pressEntryCitation,
  pressEntryPath,
  PRESS_BOILERPLATE,
  PRESS_KIND_LABELS,
  PRESS_SPOKESPERSON_NOTES,
  PRESS_SPOKESPERSON_SLUGS,
  type PressEntry,
} from "@/lib/data/press";
import { whatsAppUrlFor } from "@/lib/whatsapp";

/**
 * One published piece of coverage, on its own page at /press/<slug>.
 *
 * The page exists so each piece of coverage has a URL of its own that a journalist, a
 * search engine or an answer engine can cite for that piece alone, instead of every
 * citation landing on the shared timeline. It therefore has to stand on its own: the
 * citable statement, who was featured and what they speak to, what the publication is,
 * where the permanent copies are, a ready-made citation, and the press line.
 */

const WHATSAPP_PRESS = whatsAppUrlFor("press");

function isSpokesperson(
  slug: string,
): slug is (typeof PRESS_SPOKESPERSON_SLUGS)[number] {
  return (PRESS_SPOKESPERSON_SLUGS as readonly string[]).includes(slug);
}

export function PressEntryContent({ entry }: { entry: PressEntry }) {
  const programmeLine = pressProgrammeLine(entry);
  const source = getSyndicationSource(entry);
  const copies = getSyndicatedCopies(entry);
  const outlet = getPressOutletRecord(entry);
  const people = entry.people.flatMap((slug) => {
    const agent = getAgentBySlug(slug);
    return agent
      ? [
          {
            agent,
            credential: isSpokesperson(slug)
              ? (PRESS_SPOKESPERSON_NOTES[slug].credential ?? null)
              : null,
            speaksTo: isSpokesperson(slug)
              ? PRESS_SPOKESPERSON_NOTES[slug].speaksTo
              : null,
          },
        ]
      : [];
  });
  const otherCoverage = getPublishedPressEntries().filter(
    (other) => other.slug !== entry.slug,
  );

  return (
    <>
      <section
        aria-label="Coverage detail"
        className="section-padding bg-white"
      >
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <Link href="/press#coverage" className={`${ACTION_LINK} mb-6`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All coverage
            </Link>

            <Eyebrow>{entry.outlet}</Eyebrow>
            <h1 className="section-title !text-left">{entry.headline}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <time
                dateTime={pressDateTimeAttr(entry)}
                className="text-sm font-semibold text-neutral-900"
              >
                {entry.dateLabel}
              </time>
              <PressBadge tone="brand">
                {entry.label ?? PRESS_KIND_LABELS[entry.kind]}
              </PressBadge>
              <span className="text-sm text-neutral-500">
                {entry.medium}
                {entry.duration
                  ? ` · ${formatPressDuration(entry.duration)}`
                  : ""}
              </span>
            </div>

            {programmeLine && (
              <p className="mt-2 text-sm text-neutral-600">{programmeLine}</p>
            )}
            {source && (
              <p className="mt-1 text-sm text-neutral-600">
                Republished from{" "}
                <Link href={pressEntryPath(source)} className={INLINE_LINK}>
                  {source.outlet}
                </Link>
                {source.label ? `, where it ran as a ${source.label}` : ""}
              </p>
            )}
            {copies.length > 0 && (
              <p className="mt-1 text-sm text-neutral-600">
                Also published on{" "}
                {copies.map((copy, index) => (
                  <span key={copy.slug}>
                    {index > 0 && ", "}
                    <Link href={pressEntryPath(copy)} className={INLINE_LINK}>
                      {copy.outlet}
                    </Link>
                  </span>
                ))}
              </p>
            )}

            {entry.statement && (
              <p className="speakable-coverage mt-6 text-lg font-medium leading-relaxed text-neutral-900">
                {entry.statement}
              </p>
            )}
            <p className={`mt-4 ${PROSE}`}>{entry.summary}</p>

            {entry.image && (
              <figure className="mt-6">
                <Image
                  src={entry.image.src}
                  width={entry.image.width}
                  height={entry.image.height}
                  alt={entry.image.alt}
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="h-auto w-full rounded-xl border border-neutral-200"
                  priority
                />
                <figcaption className="mt-2 text-xs text-neutral-500">
                  {entry.image.credit}
                </figcaption>
              </figure>
            )}

            {entry.url && (
              <p className="mt-6">
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ACTION_LINK}
                >
                  {entry.urlLabel ?? `View on ${entry.outlet}`}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </p>
            )}

            {entry.relatedLinks?.length ? (
              <p className="mt-3 text-sm text-neutral-600">
                See also:{" "}
                {entry.relatedLinks.map((link, index) => (
                  <span key={link.href}>
                    {index > 0 && ", "}
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={INLINE_LINK}
                    >
                      {link.label}
                    </a>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {people.length > 0 && (
        <section
          aria-label="HomeUP people featured"
          className={`section-padding bg-neutral-50 ${SECTION_RULE}`}
        >
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <h2 className="section-title !text-left">Who is featured</h2>
              <div className="mt-6 flex flex-col gap-6">
                {people.map(({ agent, speaksTo, credential }) => (
                  <div
                    key={agent.slug}
                    className="rounded-2xl border border-neutral-200 bg-white p-6"
                  >
                    <h3 className="text-base font-semibold text-neutral-900">
                      {agent.name}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-600">
                      {agent.profileTitle
                        ? `${agent.profileTitle}, HomeUP · `
                        : ""}
                      CEA {agent.cea}
                    </p>
                    {speaksTo && <p className={`mt-3 ${PROSE}`}>{speaksTo}</p>}
                    {credential && (
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        {credential}
                      </p>
                    )}
                    <Link
                      href={`/agents/${agent.slug}`}
                      className={`mt-4 ${ACTION_LINK}`}
                    >
                      {agent.name}&apos;s profile
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section
        aria-label="Sources and citation"
        className={`section-padding bg-white ${SECTION_RULE}`}
      >
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <h2 className="section-title !text-left">Sources</h2>

            <h3 className="mt-6 text-base font-semibold text-neutral-900">
              The publication
            </h3>
            <p className={`mt-2 ${PROSE}`}>
              {outlet?.description ?? entry.outlet}
              {entry.outletUrl && (
                <>
                  {" "}
                  <a
                    href={entry.outletUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={INLINE_LINK}
                  >
                    {entry.outletUrl.replace(/^https?:\/\//, "")}
                  </a>
                </>
              )}
            </p>
            {outlet && (
              <p className="mt-2 text-sm text-neutral-600">
                Authority records:{" "}
                {outlet.sameAs.map((href, index) => (
                  <span key={href}>
                    {index > 0 && ", "}
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={INLINE_LINK}
                    >
                      {href.includes("wikidata.org") ? "Wikidata" : "Wikipedia"}
                    </a>
                  </span>
                ))}
              </p>
            )}

            {entry.archives?.length ? (
              <>
                <h3 className="mt-8 text-base font-semibold text-neutral-900">
                  Permanent copies
                </h3>
                <p className="mt-2 text-sm text-neutral-600">
                  Third-party snapshots, so this record survives if the original
                  is taken down.
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {entry.archives.map((archive) => (
                    <li key={archive.href} className="text-sm">
                      <a
                        href={archive.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={INLINE_LINK}
                      >
                        {archive.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <h3 className="mt-8 text-base font-semibold text-neutral-900">
              Cite this coverage
            </h3>
            <p className="mt-2 rounded-2xl bg-neutral-50 p-6 text-sm leading-relaxed text-neutral-700">
              {pressEntryCitation(entry)}
            </p>

            <h3 className="mt-8 text-base font-semibold text-neutral-900">
              About HomeUP
            </h3>
            <p
              className={`speakable-boilerplate mt-2 rounded-2xl bg-neutral-50 p-6 ${PROSE}`}
            >
              {PRESS_BOILERPLATE}
            </p>
            <p className={`mt-4 ${PROSE}`}>
              Media enquiries:{" "}
              <a
                href={WHATSAPP_PRESS}
                target="_blank"
                rel="noopener noreferrer"
                className={INLINE_LINK}
              >
                WhatsApp +65 8087 7015
              </a>
              , Monday to Sunday, 9am to 9pm. More for journalists on the{" "}
              <Link href="/press" className={INLINE_LINK}>
                press page
              </Link>
              , including spokespeople, verifiable facts and brand assets.
            </p>
          </div>
        </div>
      </section>

      {otherCoverage.length > 0 && (
        <section
          aria-label="Other coverage"
          className={`section-padding bg-neutral-50 ${SECTION_RULE}`}
        >
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <h2 className="section-title !text-left">More coverage</h2>
              <ul className="mt-6 flex flex-col gap-4">
                {otherCoverage.map((other) => (
                  <li
                    key={other.slug}
                    className="rounded-2xl border border-neutral-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm font-bold uppercase tracking-wider text-primary-700">
                        {other.outlet}
                      </span>
                      <time
                        dateTime={pressDateTimeAttr(other)}
                        className="text-sm text-neutral-500"
                      >
                        {other.dateLabel}
                      </time>
                    </div>
                    <Link
                      href={pressEntryPath(other)}
                      className="mt-1 block text-base font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-primary-700 hover:decoration-primary-400"
                    >
                      {other.headline}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/press#coverage" className={`mt-6 ${ACTION_LINK}`}>
                Full coverage timeline
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
