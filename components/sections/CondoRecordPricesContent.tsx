import {
  HighlightCard,
  HighlightGrid,
  METHOD_LINK,
  RecordCardGrid,
  RecordFaqList,
  RecordMethodology,
  RecordPricesHero,
  RecordSection,
  RecordTable,
  TD,
  TD_NUM,
  TD_OURS,
  TH_ROW,
  TR,
} from "@/components/sections/record-prices/RecordPricesLayout";
import {
  CONDO_ASOF_DISPLAY,
  CONDO_RECORD_CARDS,
  CONDO_RECORD_COUNTS,
  CONDO_RECORD_DATA,
  CONDO_RECORD_FAQS,
  CONDO_RECORDS,
  CONDO_SALES_YEAR,
  HIGHEST_PSF_RECORD,
  MOST_BEATEN_RECORD,
  PROJECT_HIGH,
  REGISTER_MONTHS,
  REGISTER_YEARS,
  condoPreviousBest,
  condoTableStatus,
  earlierSalesPhrase,
  psfText,
  sqft,
} from "@/lib/data/condo-record-prices";
import { HDB_RECORD_PRICES_PATH } from "@/lib/data/hdb-record-prices";
import { formatMoney, formatMonth, formatNumber } from "@/lib/data/record-prices-shared";

/**
 * Server component by design. Every record card, the summary table and every FAQ answer must be
 * in the server-rendered HTML (many AI crawlers do not run JavaScript).
 *
 * Every claim is about the moment of sale. The page never says a record "still stands": later
 * sales keep coming and the page is only refreshed now and then.
 *
 * Same layout pieces as the HDB record prices page (components/sections/record-prices/).
 */

const TABLE_COLUMNS = [
  { label: "Project" },
  { label: "Street" },
  { label: "Size (sqft)", numeric: true },
  { label: "HomeUP sale", numeric: true },
  { label: "$ psf", numeric: true },
  { label: "Sold" },
  { label: "Previous best", numeric: true },
  { label: "When" },
  { label: "Earlier sales", numeric: true },
  { label: "Since" },
  { label: "Status" },
];

export function CondoRecordPricesContent() {
  const { total, ties, earlierSales } = CONDO_RECORD_COUNTS;
  const asOf = <time dateTime={CONDO_RECORD_DATA.asOf}>{CONDO_ASOF_DISPLAY}</time>;
  const ura = CONDO_RECORD_DATA.sources.ura;

  return (
    <>
      {/* 1. Hero */}
      <RecordPricesHero
        verifiedAgainst={<>Verified against URA&apos;s public transaction register</>}
        updated={asOf}
        title={
          <>
            <span className="text-amber-700">{total}</span> of our {CONDO_SALES_YEAR} condo sales were
            a record price for their size when we sold them.
          </>
        }
        sub={
          <>
            When we sold it, each one matched or beat the highest price on URA&apos;s transaction
            register for a unit of that exact size in the same project, across new sale, sub sale
            and resale. Prices move, so later sales may since have gone higher.
          </>
        }
        stats={[
          { value: total, label: "Record prices when sold", sub: "highest for the unit size" },
          {
            value: formatNumber(earlierSales),
            label: "Earlier sales beaten or matched",
            sub: "same size, same project, before each sale",
          },
          { value: `${REGISTER_YEARS} yrs`, label: "Checked against", sub: "URA's full public register" },
        ]}
        crossLink={{ href: HDB_RECORD_PRICES_PATH, label: "HDB record prices" }}
      />

      {/* 2. The record breakers */}
      <RecordSection
        id="h-records"
        tone="muted"
        title="The record breakers"
        aside="By how many earlier sales each one beat"
        intro={
          <>
            When HomeUP sold each of these, it matched or beat every transaction URA had on file for
            that unit size in that project. Each card shows where the sale stood at that moment.
          </>
        }
      >
        <RecordCardGrid cards={CONDO_RECORD_CARDS} />
      </RecordSection>

      {/* 3. Summary table */}
      <RecordSection
        id="h-table"
        tone="white"
        title={`All ${total} records at a glance`}
        intro={
          <>
            Prices are as transacted. &quot;Previous best&quot; is the highest earlier transaction
            for the same unit size in the same project on URA&apos;s register, before our sale.
          </>
        }
      >
        <RecordTable
          caption={`Condo record prices set by HomeUP in ${CONDO_SALES_YEAR}`}
          columns={TABLE_COLUMNS}
          minWidth="min-w-[960px]"
        >
          {CONDO_RECORDS.map((r) => {
            const prev = condoPreviousBest(r);
            return (
              <tr key={r.id} className={TR}>
                <th scope="row" className={TH_ROW}>
                  {r.project}
                </th>
                <td className={TD}>{r.street}</td>
                <td className={TD_NUM}>{formatNumber(r.sizeSqft)}</td>
                <td className={TD_OURS}>{formatMoney(r.price)}</td>
                <td className={TD_NUM}>{formatMoney(r.psf)}</td>
                <td className={`whitespace-nowrap ${TD}`}>
                  <time dateTime={r.saleMonth}>{formatMonth(r.saleMonth)}</time>
                </td>
                <td className={TD_NUM}>{prev.price}</td>
                <td className={TD}>{prev.when}</td>
                <td className={TD_NUM}>{r.comparablesBeforeSale}</td>
                <td className={`whitespace-nowrap ${TD}`}>{formatMonth(r.comparablesSinceMonth)}</td>
                <td className={TD}>{condoTableStatus(r)}</td>
              </tr>
            );
          })}
        </RecordTable>
      </RecordSection>

      {/* 4. Also worth bragging about */}
      <RecordSection id="h-notable" tone="muted" title="Also worth bragging about">
        <HighlightGrid columns={[HIGHEST_PSF_RECORD, MOST_BEATEN_RECORD, PROJECT_HIGH].filter(Boolean).length === 3 ? 3 : 2}>
          {HIGHEST_PSF_RECORD && (
            <HighlightCard kicker="Highest $psf record" value={psfText(HIGHEST_PSF_RECORD.psf)}>
              <strong className="font-semibold text-neutral-900">{HIGHEST_PSF_RECORD.project}</strong>,{" "}
              {sqft(HIGHEST_PSF_RECORD)}, sold for {formatMoney(HIGHEST_PSF_RECORD.price)} in{" "}
              {formatMonth(HIGHEST_PSF_RECORD.saleMonth)}: the highest price on URA&apos;s register for
              a unit this size in the project at the time, since{" "}
              {formatMonth(HIGHEST_PSF_RECORD.comparablesSinceMonth)}.
            </HighlightCard>
          )}
          {MOST_BEATEN_RECORD && (
            <HighlightCard kicker="Most sales beaten" value={`${MOST_BEATEN_RECORD.comparablesBeforeSale} sales`}>
              <strong className="font-semibold text-neutral-900">{MOST_BEATEN_RECORD.project}</strong>,{" "}
              {sqft(MOST_BEATEN_RECORD)}. In {formatMonth(MOST_BEATEN_RECORD.saleMonth)}, HomeUP sold it
              for more than {earlierSalesPhrase(MOST_BEATEN_RECORD)} on URA&apos;s register since{" "}
              {formatMonth(MOST_BEATEN_RECORD.comparablesSinceMonth)}.
            </HighlightCard>
          )}
          {/* Not a record (no earlier sale of the same size), so it is never counted in the total. */}
          {PROJECT_HIGH && (
            <HighlightCard kicker="Highest price in the project" value={formatMoney(PROJECT_HIGH.price)}>
              <strong className="font-semibold text-neutral-900">{PROJECT_HIGH.project}</strong>,{" "}
              {formatNumber(PROJECT_HIGH.sizeSqft)} sqft. When HomeUP sold it in{" "}
              {formatMonth(PROJECT_HIGH.saleMonth)}, it was the highest price paid for any unit at{" "}
              {PROJECT_HIGH.project} on URA&apos;s register since{" "}
              {formatMonth(PROJECT_HIGH.comparablesSinceMonth)}. The previous highest was{" "}
              {formatMoney(PROJECT_HIGH.priorBest.price)}, for a{" "}
              {formatNumber(PROJECT_HIGH.priorBest.sizeSqft)} sqft unit in{" "}
              {formatMonth(PROJECT_HIGH.priorBest.month)}.
            </HighlightCard>
          )}
        </HighlightGrid>
      </RecordSection>

      {/* 5. FAQ */}
      <RecordSection id="h-faq" tone="white" title="Questions sellers ask" narrow>
        <RecordFaqList faqs={CONDO_RECORD_FAQS} />
      </RecordSection>

      {/* 6. Methodology */}
      <RecordMethodology>
        <li>Source 1: HomeUP&apos;s own {CONDO_SALES_YEAR} closings tracker.</li>
        <li>
          Source 2:{" "}
          <a href={ura.url} target="_blank" rel="noopener noreferrer" className={METHOD_LINK}>
            URA&apos;s public Private Residential Property Transactions e-service
          </a>
          , pulled project by project. It covers caveats lodged and options issued in the last{" "}
          {REGISTER_MONTHS} months, so older sales are not part of these comparisons.
        </li>
        <li>
          &quot;Same size&quot; means the same strata area as URA records it (URA lists area in sqm;
          sqft figures here use URA&apos;s conversion).
        </li>
        <li>
          A record means our transacted price was the highest on URA&apos;s register for that size
          in that project at the time of our sale, across new sale, sub sale and resale. Only sales
          in earlier months are compared. Sales after ours are not, so a later sale may since have
          gone higher. This page does not track that.
        </li>
        <li>
          Where our price exactly matches an earlier transaction&apos;s, we say it matched the record
          rather than beat it.{ties > 0 && ` That's the case for ${ties} of the ${total}.`}
        </li>
        <li>
          Figures were checked against URA&apos;s register on {asOf}. Because URA&apos;s register only
          goes back {REGISTER_MONTHS} months from that day, the earliest comparisons start in{" "}
          {formatMonth(CONDO_RECORD_DATA.records.map((r) => r.comparablesSinceMonth).sort()[0])}.
        </li>
        <li>
          &quot;Sold&quot; is the sale date as URA records it: the date the option was exercised for
          resales, or the option date for new sales.
        </li>
        <li>
          Only sales already in URA&apos;s register are included. Our most recent sales will be added
          once their caveats are lodged.
        </li>
        <li>Prices are as transacted.</li>
      </RecordMethodology>
    </>
  );
}
