import { MAX_PROCESSES, type ProcessField, type ProcessRow } from "../../simulator/types";
import { processFieldId } from "../../simulator/validation";
import {
  bezelCoreClass,
  bezelShellClass,
  panelTitleClass,
  primaryCtaClass,
  primaryCtaIconWellClass,
  secondaryButtonClass,
} from "../styles";
import { ProcessTableRow } from "./ProcessTableRow";

interface ProcessPanelProps {
  rows: ProcessRow[];
  showPriority: boolean;
  invalidFields: Set<string>;
  canAddRow: boolean;
  canRemoveRow: boolean;
  isSubmitting: boolean;
  onAddRow: () => void;
  onRemoveRow: (key: number) => void;
  onUpdateRow: (key: number, field: ProcessField, value: string) => void;
  onRandomizeRows: () => void;
}

const headCellClass =
  "px-1.5 pb-2.5 text-xs font-semibold tracking-[0.02em] text-muted md:px-2 md:whitespace-nowrap";

export function ProcessPanel({
  rows,
  showPriority,
  invalidFields,
  canAddRow,
  canRemoveRow,
  isSubmitting,
  onAddRow,
  onRemoveRow,
  onUpdateRow,
  onRandomizeRows,
}: ProcessPanelProps) {
  return (
    <div className={`${bezelShellClass} min-w-0`}>
      <fieldset className={`${bezelCoreClass} m-0 min-w-0 border-0`}>
        <legend className="sr-only">Process queue</legend>

        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
          <h2 className={`${panelTitleClass} m-0`}>Process Queue</h2>
          <span className="font-mono text-xs text-muted tabular-nums">
            {rows.length} / {MAX_PROCESSES} processes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className={`${headCellClass} w-14 pl-1`}>
                  ID
                </th>
                <th scope="col" className={headCellClass}>
                  Arrival Time
                </th>
                <th scope="col" className={headCellClass}>
                  Burst Time
                </th>
                {showPriority && (
                  <th scope="col" className={headCellClass}>
                    Priority
                  </th>
                )}
                <th scope="col" className={`${headCellClass} w-12 pr-0 text-right`}>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <ProcessTableRow
                  key={row.key}
                  row={row}
                  name={`P${index + 1}`}
                  showPriority={showPriority}
                  canRemove={canRemoveRow}
                  isInvalid={(field) => invalidFields.has(processFieldId(row.key, field))}
                  onChange={(field, value) => onUpdateRow(row.key, field, value)}
                  onRemove={() => onRemoveRow(row.key)}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className={secondaryButtonClass}
              disabled={!canAddRow}
              onClick={onAddRow}
            >
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M8 3.25v9.5M3.25 8h9.5" />
              </svg>
              <span>Add Process</span>
            </button>
            <button type="button" className={secondaryButtonClass} onClick={onRandomizeRows}>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2.5 5h2.2l5.8 6h3M11.75 9.25L13.5 11l-1.75 1.75" />
                <path d="M2.5 11h2.2l1.8-1.85M9.5 6.85L10.5 5h3M11.75 3.25L13.5 5l-1.75 1.75" />
              </svg>
              <span>Randomize</span>
            </button>
          </div>

          <button type="submit" className={primaryCtaClass} disabled={isSubmitting}>
            <span>{isSubmitting ? "Simulating..." : "Run Simulation"}</span>
            <span className={primaryCtaIconWellClass} aria-hidden="true">
              <svg
                viewBox="0 0 16 16"
                width="13"
                height="13"
                fill="currentColor"
              >
                <path d="M5.25 3.65a.6.6 0 0 1 .9-.52l6.6 4.35a.6.6 0 0 1 0 1.04l-6.6 4.35a.6.6 0 0 1-.9-.52V3.65Z" />
              </svg>
            </span>
          </button>
        </div>
      </fieldset>
    </div>
  );
}
