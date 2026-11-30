from app.schemas import SimulationRequest, TimelineSegment


def simulate_fcfs(request: SimulationRequest) -> list[TimelineSegment]:
    """First Come First Serve (non-preemptive). Ties break by arrival time, then process ID."""
    ordered = sorted(request.processes, key=lambda p: (p.arrival, p.id))
    timeline: list[TimelineSegment] = []
    current_time = 0

    for proc in ordered:
        if current_time < proc.arrival:
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=proc.arrival))
            current_time = proc.arrival

        end_time = current_time + proc.burst
        timeline.append(TimelineSegment(process_id=proc.id, start=current_time, end=end_time))
        current_time = end_time

    return timeline
