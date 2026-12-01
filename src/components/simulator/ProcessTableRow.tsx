import type { ProcessField, ProcessRow } from "../../simulator/types";
import { fieldClass, secondaryButtonClass } from "../styles";

interface ProcessTableRowProps {
  row: ProcessRow;
  name: string;
  showPriority: boolean;
  canRemove: boolean;
  isInvalid: (field: ProcessField) => boolean;
  onChange: (field: ProcessField, value: string) => void;
  onRemove: () => void;
}

export function ProcessTableRow({
  row,
  name,
  showPriority,
  canRemove,
  isInvalid,
  onChange,
  onRemove,
}: ProcessTableRowProps) {
  const numberCell = (field: ProcessField, label: string, min: number, placeholder: string) => (
    <td className="px-1.5 py-2 md:px-2">
      <input
        type="number"
        inputMode="numeric"
        min={min}
        step={1}
        placeholder={placeholder}
        aria-label={`${name} ${label}`}
        aria-invalid={isInvalid(field)}
        className={`${fieldClass} min-w-16 font-mono tabular-nums`}
        value={row[field]}
        onChange={(event) => onChange(field, event.target.value)}
      />
    </td>
  );

  return (
    <tr className="border-b border-rule/75 last:border-b-0">
      <th scope="row" className="py-2 pr-2 pl-1 text-left">
        <span className="inline-flex min-w-[2.5rem] items-center justify-center rounded-lg border border-rule bg-[var(--bezel-outer-bg)] px-2 py-1 font-mono text-xs font-semibold text-accent">
          {name}
        </span>
      </th>
      {numberCell("arrival", "arrival time", 0, "0")}
      {numberCell("burst", "burst time", 1, "4")}
      {showPriority && numberCell("priority", "priority", 0, "1")}
      <td className="py-2 pr-0 pl-1.5 text-right">
        <button
          type="button"
          className={`${secondaryButtonClass} w-11 px-0 text-muted hover:text-ink md:w-10`}
          aria-label={`Remove ${name}`}
          disabled={!canRemove}
          onClick={onRemove}
        >
          <svg
            viewBox="0 0 16 16"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4.25 4.25l7.5 7.5M11.75 4.25l-7.5 7.5" />
          </svg>
        </button>
      </td>
    </tr>
  );
}
