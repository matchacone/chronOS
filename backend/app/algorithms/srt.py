from app.schemas import SimulationRequest, TimelineSegment


def simulate_srt(request: SimulationRequest) -> list[TimelineSegment]:
    """Shortest Remaining Time (preemptive). Ties break by remaining time, arrival, then ID."""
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

        chosen = min(ready, key=lambda proc: (remaining[proc.id], proc.arrival, proc.id))
        completion_time = current_time + remaining[chosen.id]
        future_arrivals = [proc.arrival for proc in unfinished if proc.arrival > current_time]
        next_event = (
            min(completion_time, min(future_arrivals)) if future_arrivals else completion_time
        )

        timeline.append(TimelineSegment(process_id=chosen.id, start=current_time, end=next_event))
        remaining[chosen.id] -= next_event - current_time
        current_time = next_event

    return timeline
