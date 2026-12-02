from app.schemas import SimulationRequest, TimelineSegment


def simulate_priority(request: SimulationRequest) -> list[TimelineSegment]:
    """Priority (non-preemptive). Lower number = higher priority. Ties break by arrival, then ID."""
    pending = list(request.processes)
    timeline: list[TimelineSegment] = []
    current_time = 0

    while pending:
        ready = [proc for proc in pending if proc.arrival <= current_time]

        if not ready:
            next_arrival = min(proc.arrival for proc in pending)
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=next_arrival))
            current_time = next_arrival
            continue

        # SimulationRequest validation guarantees every process has a priority here.
        chosen = min(
            ready,
            key=lambda proc: (
                proc.priority if proc.priority is not None else 0,
                proc.arrival,
                proc.id,
            ),
        )
        end = current_time + chosen.burst
        timeline.append(TimelineSegment(process_id=chosen.id, start=current_time, end=end))
        pending.remove(chosen)
        current_time = end

    return timeline