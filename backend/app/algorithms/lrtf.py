from app.schemas import SimulationRequest, TimelineSegment


def simulate_lrtf(request: SimulationRequest) -> list[TimelineSegment]:
    """Longest Remaining Time First (preemptive). Ties break by remaining time, arrival, then ID."""
    remaining = {proc.id: proc.burst for proc in request.processes}
    timeline: list[TimelineSegment] = []
    current_time = 0

    while any(rem > 0 for rem in remaining.values()):
        unfinished = [proc for proc in request.processes if remaining[proc.id] > 0]
        ready = [proc for proc in unfinished if proc.arrival <= current_time]

        if not ready:
            next_arrival = min(proc.arrival for proc in unfinished)
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=next_arrival))
            current_time = next_arrival
            continue

        chosen = min(ready, key=lambda proc: (-remaining[proc.id], proc.arrival, proc.id))

        if timeline and timeline[-1].process_id == chosen.id and timeline[-1].end == current_time:
            last = timeline[-1]
            timeline[-1] = TimelineSegment(
                process_id=last.process_id,
                start=last.start,
                end=current_time + 1,
            )
        else:
            timeline.append(
                TimelineSegment(process_id=chosen.id, start=current_time, end=current_time + 1)
            )

        remaining[chosen.id] -= 1
        current_time += 1

    return timeline