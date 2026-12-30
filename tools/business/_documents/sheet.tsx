import { QrCode } from "@/components/ui/qr-code";
import { cn } from "@/lib/utils";

import type {
  DocumentView,
  ViewFact,
  ViewParty,
  ViewTable,
  ViewTotal,
} from "./types";

const ALIGN = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

/** Shows a logo or signature the visitor added; it is a data URL, so there is nothing for next/image to optimise. */
const Picture = ({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} className={className} />
);

/** A small grey heading over a block. */
const Heading = ({ children }: { children: string }) => (
  <p className="text-[0.9em] text-stone-600">{children}</p>
);

/** Label and value pairs in two columns. */
const Facts = ({ facts }: { facts: readonly ViewFact[] }) => (
  <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-[1.2em] gap-y-[0.15em]">
    {facts.map((fact, index) => (
      <div key={index} className="contents">
        <dt className="text-stone-600">{fact.label}</dt>
        <dd className="wrap-anywhere">{fact.value}</dd>
      </div>
    ))}
  </dl>
);

/** A name and address block. */
const PartyBlock = ({ party }: { party: ViewParty }) => (
  <div className="min-w-0 flex-1 wrap-anywhere">
    <Heading>{party.heading}</Heading>
    {party.name && <p className="text-[1.1em] font-semibold">{party.name}</p>}
    {party.lines.map((line, index) => (
      <p key={index}>{line}</p>
    ))}
  </div>
);

/** A table with a coloured heading row that repeats when it runs over printed pages. */
const SheetTable = ({ table, color }: { table: ViewTable; color: string }) => (
  <table
    className="w-full table-fixed border-collapse"
    aria-label={table.label}
  >
    <colgroup>
      {table.columns.map((column) => (
        <col key={column.key} style={{ width: `${column.width}%` }} />
      ))}
    </colgroup>
    <thead>
      <tr style={{ backgroundColor: color }} className="text-white">
        {table.columns.map((column) => (
          <th
            key={column.key}
            scope="col"
            className={cn(
              "px-[0.5em] py-[0.5em] font-semibold",
              ALIGN[column.align],
            )}
          >
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {table.rows.map((row, index) => (
        <tr
          key={index}
          className="break-inside-avoid border-b border-stone-300 align-top"
        >
          {table.columns.map((column) => (
            <td
              key={column.key}
              className={cn(
                "px-[0.5em] py-[0.5em] wrap-anywhere tabular-nums",
                ALIGN[column.align],
              )}
            >
              {row[column.key]}
              {column.key === "item" && row.details && (
                <span className="block whitespace-pre-line">{row.details}</span>
              )}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

/** One row of the totals; the total itself gets a rule above it. */
const TotalRow = ({ total }: { total: ViewTotal }) => (
  <div
    className={cn(
      "flex justify-between gap-[1em] py-[0.2em]",
      total.strong &&
        "mt-[0.3em] border-t border-stone-300 pt-[0.4em] text-[1.2em] font-semibold",
    )}
  >
    <dt className={cn(!total.strong && "text-stone-600")}>{total.label}</dt>
    <dd className="text-right tabular-nums">{total.value}</dd>
  </div>
);

/**
 * Draws a finished document as it will print. Every size is in em, so the same markup fills the
 * on-screen preview and the printed page just by changing the font size around it. Always light,
 * because it is paper.
 */
export const DocumentSheet = ({
  view,
  copy,
}: {
  view: DocumentView;
  copy: string;
}) => (
  <div className="space-y-[1.6em] bg-white leading-[1.4] text-stone-900">
    {view.banner && <p className="text-[0.9em] font-semibold">{view.banner}</p>}

    <header
      className="flex gap-[2em] border-b-2 pb-[1.1em]"
      style={{ borderColor: view.accent }}
    >
      <div className="min-w-0 flex-1 wrap-anywhere">
        {view.logo && (
          <Picture
            src={view.logo}
            alt={`${view.seller.name} logo`}
            className="mb-[1em] max-h-[6.2em] max-w-[19em]"
          />
        )}
        <p className="text-[1.45em] leading-tight font-semibold">
          {view.seller.name}
        </p>
        {view.seller.lines.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
      <div className="min-w-0 flex-1 space-y-[0.6em]">
        <div>
          <p
            className="text-[2.2em] leading-tight font-semibold"
            style={{ color: view.accent }}
          >
            {view.title}
          </p>
          {copy && <Heading>{copy}</Heading>}
        </div>
        <Facts facts={view.facts} />
      </div>
    </header>

    {view.parties.length > 0 && (
      <div className="flex gap-[2em]">
        {view.parties.map((party) => (
          <PartyBlock key={party.heading} party={party} />
        ))}
      </div>
    )}

    {view.statement && (
      <p className="text-[1.16em] wrap-anywhere">{view.statement}</p>
    )}

    {view.items && <SheetTable table={view.items} color={view.accent} />}

    {view.totals.length > 0 && (
      <div className="flex break-inside-avoid items-start gap-[2.5em]">
        <div className="min-w-0 flex-1">
          {view.words && (
            <>
              <Heading>Amount in words</Heading>
              <p>{view.words}</p>
            </>
          )}
        </div>
        <dl className="w-[25em] shrink-0">
          {view.totals.map((total, index) => (
            <TotalRow key={index} total={total} />
          ))}
        </dl>
      </div>
    )}

    {view.taxTable && (
      <div className="text-[0.94em]">
        <SheetTable table={view.taxTable} color="#57534e" />
      </div>
    )}

    {view.notes.map((note) => (
      <div key={note.heading} className="wrap-anywhere">
        <Heading>{note.heading}</Heading>
        <p className="whitespace-pre-line">{note.text}</p>
      </div>
    ))}

    {view.disclaimer && (
      <p className="text-[0.9em] text-stone-600">{view.disclaimer}</p>
    )}

    <footer className="flex break-inside-avoid items-start gap-[2em]">
      {view.upi && (
        <div className="w-[10em] shrink-0 text-center">
          <QrCode
            value={view.upi.link}
            label={view.upi.caption}
            className="w-full"
          />
          <p className="text-[0.9em]">{view.upi.caption}</p>
        </div>
      )}
      <div className="min-w-0 flex-1">
        {view.payment.length > 0 && (
          <>
            <Heading>Pay to</Heading>
            <Facts facts={view.payment} />
          </>
        )}
      </div>
      {view.signature.stamp && (
        <div className="flex size-[6.5em] shrink-0 items-center justify-center border border-dashed border-stone-400 text-center text-[0.9em] text-stone-600">
          Revenue stamp
        </div>
      )}
      {!view.signature.none && (
        <div className="w-[19em] shrink-0 text-right wrap-anywhere">
          <p>{view.signature.above}</p>
          {view.signature.image ? (
            <Picture
              src={view.signature.image}
              alt="Signature"
              className="my-[0.6em] ml-auto max-h-[5em] max-w-[15em]"
            />
          ) : (
            <div className="h-[5.5em]" />
          )}
          <p className="whitespace-pre-line text-stone-600">
            {view.signature.below}
          </p>
        </div>
      )}
    </footer>

    {view.counterSign && (
      <div className="w-[24em] break-inside-avoid">
        <p>{view.counterSign}</p>
        <p className="mt-[4em] border-t border-stone-400 pt-[0.3em] text-[0.9em] text-stone-600">
          Name, signature and date
        </p>
      </div>
    )}
  </div>
);

/** Draws several short documents one below another, with a line to cut along; none is split over two pages. */
export const DocumentStack = ({
  views,
  copy,
}: {
  views: readonly DocumentView[];
  copy: string;
}) =>
  views.map((view, index) => (
    <div
      key={index}
      className="break-inside-avoid not-first:mt-[1.4em] not-first:border-t not-first:border-dashed not-first:border-stone-400 not-first:pt-[1.4em]"
    >
      <DocumentSheet view={view} copy={copy} />
    </div>
  ));
