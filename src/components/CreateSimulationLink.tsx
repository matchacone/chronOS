import type { AlgorithmId } from "../algorithms";
import { primaryCtaClass, primaryCtaIconWellClass } from "./styles";

interface CreateSimulationLinkProps {
  algorithmId: AlgorithmId;
}

/**
 * Primary forward CTA into the /simulate workbench.
 * Purpose-Gate (R-08): trailing arrow icon indicates navigating to a separate route with the active algorithm preloaded.
 */
export function CreateSimulationLink({ algorithmId }: CreateSimulationLinkProps) {
  return (
    <a href={`/simulate?algorithm=${algorithmId}`} className={`create-simulation ${primaryCtaClass}`}>
      <span>Create scheduling simulation</span>
      <span className={primaryCtaIconWellClass} aria-hidden="true">
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 11.5L11.5 4.5" />
          <path d="M6 4.5h5.5V10" />
        </svg>
      </span>
    </a>
  );
}
