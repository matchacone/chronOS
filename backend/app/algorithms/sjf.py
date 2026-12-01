from app.schemas import SimulationRequest, TimelineSegment


def simulate_sjf(request: SimulationRequest) -> list[TimelineSegment]:
    """Shortest Job First (non-preemptive). Ties break by burst, arrival time, then process ID."""
    remaining = list(request.processes)
    timeline: list[TimelineSegment] = []
    current_time = 0

    while remaining:
        ready = [proc for proc in remaining if proc.arrival <= current_time]
        if not ready:
            next_arrival = min(proc.arrival for proc in remaining)
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=next_arrival))
            current_time = next_arrival
            ready = [proc for proc in remaining if proc.arrival <= current_time]

        chosen = min(ready, key=lambda proc: (proc.burst, proc.arrival, proc.id))
        end_time = current_time + chosen.burst
        timeline.append(TimelineSegment(process_id=chosen.id, start=current_time, end=end_time))
        current_time = end_time
        remaining.remove(chosen)

    return timeline
