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
import { CONDO_RECORD_PRICES_PATH } from "@/lib/data/condo-record-prices";
import {
  ASOF_DISPLAY,
  HDB_DATA_START_YEAR,
  HDB_RECORD_CARDS,
  HDB_RECORD_COUNTS,
  HDB_RECORD_DATA,
  HDB_RECORD_FAQS,
  HDB_RECORDS,
  LONGEST_STANDING_RECORD,
  PRICIEST_RECORD,
  SALES_YEAR,
  earlierPhrase,
  formatMoney,
  formatMonth,
  formatMonthLong,
  tableStatus,
} from "@/lib/data/hdb-record-prices";

/**
 * Server component by design. Every record card, the summary table and every FAQ answer must be
 * in the server-rendered HTML (many AI crawlers do not run JavaScript).
 *
 * Every claim is about the moment of sale. The page never says a record "still stands": later
 * sales keep coming and the page is only refreshed now and then.
 *
 * The layout pieces are shared with the condo record prices page
 * (components/sections/record-prices/), so the two pages look the same.
 */

const TABLE_COLUMNS = [
  { label: "Block and street" },
  { label: "Flat type" },
  { label: "Storey" },
  { label: "HomeUP sale", numeric: true },
  { label: "OTP" },
  { label: "Previous best", numeric: true },
  { label: "When" },
  { label: "Earlier resales", numeric: true },
  { label: "Since" },
  { label: "Status" },
];

export function HdbRecordPricesContent() {
  const { total, ties, earlierResales } = HDB_RECORD_COUNTS;
  const asOfIso = HDB_RECORD_DATA.asOf;
  const hdbSource = HDB_RECORD_DATA.sources.hdb;
  const asOf = <time dateTime={asOfIso}>{ASOF_DISPLAY}</time>;

  return (
    <>
      {/* 1. Hero */}
      <RecordPricesHero
        verifiedAgainst={<>Verified against HDB&apos;s resale records on data.gov.sg</>}
        updated={asOf}
        title={
          <>
            <span className="text-amber-700">{total}</span> of our {SALES_YEAR} HDB sales set the
            price record for their flat type in their block.
          </>
        }
        sub={
          <>
            When we sold it, each one matched or beat the highest price ever paid for that flat type
            in that block, checked against every resale HDB has published since{" "}
            {HDB_DATA_START_YEAR}. Prices move, so later sales may since have gone higher.
          </>
        }
        stats={[
          { value: total, label: "Block record prices", sub: "highest for the flat type when sold" },
          {
            value: earlierResales.toLocaleString("en-US"),
            label: "Earlier resales beaten or matched",
            sub: "same flat type, same block, before each sale",
          },
          { value: HDB_DATA_START_YEAR, label: "Checked back to", sub: "HDB's full resale history" },
        ]}
        crossLink={{ href: CONDO_RECORD_PRICES_PATH, label: "Condo record prices" }}
      />

      {/* 2. The record breakers */}
      <RecordSection
        id="h-records"
        tone="muted"
        title="The record breakers"
        aside="By how many earlier resales each one beat"
        intro={
          <>
            When HomeUP sold each of these, it matched or beat every resale price HDB had on record
            for that flat type in that block, going back as far as {HDB_DATA_START_YEAR}. Each card
            shows where the sale stood at that moment.
          </>
        }
      >
        <RecordCardGrid cards={HDB_RECORD_CARDS} />
      </RecordSection>

      {/* 3. Summary table */}
      <RecordSection
        id="h-table"
        tone="white"
        title={`All ${total} records at a glance`}
        intro={
          <>
            Prices are as transacted. &quot;Previous best&quot; is the highest resale of the same flat
            type in the same block on HDB&apos;s record before ours.
          </>
        }
      >
        <RecordTable
          caption={`HDB block record prices set by HomeUP in ${SALES_YEAR}`}
          columns={TABLE_COLUMNS}
          minWidth="min-w-[760px]"
        >
          {HDB_RECORDS.map((r) => {
            const prev = r.priorBest;
            return (
              <tr key={r.id} className={TR}>
                <th scope="row" className={TH_ROW}>
                  {r.displayName}
                </th>
                <td className={TD}>{r.flatType}</td>
                <td className={`whitespace-nowrap ${TD}`}>{r.storeyRange}</td>
                <td className={TD_OURS}>{formatMoney(r.price)}</td>
                <td className={`whitespace-nowrap ${TD}`}>{formatMonth(r.otpMonth)}</td>
                <td className={TD_NUM}>{prev ? formatMoney(prev.price) : ""}</td>
                <td className={`whitespace-nowrap ${TD}`}>{prev ? formatMonth(prev.month) : ""}</td>
                <td className={TD_NUM}>{r.comparablesBeforeSale}</td>
                <td className={TD}>{r.comparablesSinceYear}</td>
                <td className={TD}>{tableStatus(r)}</td>
              </tr>
            );
          })}
        </RecordTable>
      </RecordSection>

      {/* 4. Also worth bragging about */}
      <RecordSection id="h-notable" tone="muted" title="Also worth bragging about">
        <HighlightGrid>
          <HighlightCard kicker="Million-dollar flats" value={HDB_RECORD_DATA.millionDollarFlats2026}>
            HDB flats HomeUP sold at $1 million or more in {SALES_YEAR} (as of {asOf})
            {PRICIEST_RECORD && PRICIEST_RECORD.price >= 1_000_000 ? (
              <>
                , including a{" "}
                <strong className="font-semibold text-neutral-900">
                  {formatMoney(PRICIEST_RECORD.price)}
                </strong>{" "}
                {PRICIEST_RECORD.flatType} at {PRICIEST_RECORD.displayName} that set its block&apos;s
                record.
              </>
            ) : (
              "."
            )}
          </HighlightCard>
          {LONGEST_STANDING_RECORD && (
            <HighlightCard
              kicker="Most resales beaten"
              value={`${LONGEST_STANDING_RECORD.comparablesBeforeSale} sales`}
            >
              <strong className="font-semibold text-neutral-900">
                {LONGEST_STANDING_RECORD.displayName}
              </strong>
              , {LONGEST_STANDING_RECORD.flatType}. With an OTP in{" "}
              {formatMonth(LONGEST_STANDING_RECORD.otpMonth)}, HomeUP sold it for more than{" "}
              {earlierPhrase(LONGEST_STANDING_RECORD)} in the block since{" "}
              {LONGEST_STANDING_RECORD.comparablesSinceYear}.
            </HighlightCard>
          )}
        </HighlightGrid>
      </RecordSection>

      {/* 5. FAQ */}
      <RecordSection id="h-faq" tone="white" title="Questions sellers ask" narrow>
        <RecordFaqList faqs={HDB_RECORD_FAQS} />
      </RecordSection>

      {/* 6. Methodology */}
      <RecordMethodology>
        <li>Source 1: HomeUP&apos;s own {SALES_YEAR} closings tracker, seller-side HDB sales only.</li>
        <li>
          Source 2:{" "}
          <a href={hdbSource.url} target="_blank" rel="noopener noreferrer" className={METHOD_LINK}>
            HDB&apos;s resale flat prices on data.gov.sg
          </a>
          , all five published datasets, covering every HDB resale from January{" "}
          {HDB_DATA_START_YEAR} to {formatMonthLong(HDB_RECORD_DATA.dataThroughMonth)}.
        </li>
        <li>
          Each sale is compared with every other resale of the same flat type in the same block
          (same block number and street). HDB groups executive apartments and executive
          maisonettes together as &quot;Executive&quot;.
        </li>
        <li>
          A record means our resale price matched or beat every other resale of that flat type in
          that block that HDB had registered up to and including the month of our sale. Sales
          registered in the same month as ours are treated as earlier, so they count against us.
        </li>
        <li>
          Resales registered after ours are not compared, so a later sale may since have gone
          higher. This page shows where each sale stood when we sold it and does not track that.
        </li>
        <li>
          Where an earlier sale was registered at exactly the same price, we say ours matched the
          record rather than beat it.
          {ties > 0 && ` That's the case for ${ties} of the ${total}.`}
        </li>
        <li>Figures were checked against HDB&apos;s published data on {asOf}.</li>
        <li>
          Dates: our dates are the month of the Option to Purchase. HDB dates resales by
          registration month (by approval month before March 2012), which is usually one to two
          months after the OTP.
        </li>
        <li>
          Only sales already published in HDB&apos;s data are included. Our most recent sales will
          be added once HDB registers them.
        </li>
        <li>
          Floor levels are shown as HDB&apos;s three-storey ranges, the same way HDB publishes them,
          not the exact unit.
        </li>
        <li>Prices are as transacted and are not adjusted for inflation.</li>
      </RecordMethodology>
    </>
  );
}
