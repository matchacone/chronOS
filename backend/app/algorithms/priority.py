from app.schemas import ProcessInput, SimulationRequest, TimelineSegment


def _priority(proc: ProcessInput) -> int:
    return proc.priority if proc.priority is not None else 0


def _rank(proc: ProcessInput) -> tuple[int, int, int]:
    return (_priority(proc), proc.arrival, proc.id)


def simulate_priority(request: SimulationRequest) -> list[TimelineSegment]:
    """Priority Scheduling (lower number wins). Ties break by arrival time, then process ID."""
    if request.preemptive:
        return _simulate_preemptive(request.processes)
    return _simulate_non_preemptive(request.processes)


def _simulate_non_preemptive(processes: list[ProcessInput]) -> list[TimelineSegment]:
    remaining = list(processes)
    timeline: list[TimelineSegment] = []
    current_time = 0

    while remaining:
        ready = [proc for proc in remaining if proc.arrival <= current_time]
        if not ready:
            next_arrival = min(proc.arrival for proc in remaining)
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=next_arrival))
            current_time = next_arrival
            continue

        chosen = min(ready, key=_rank)
        end_time = current_time + chosen.burst
        timeline.append(TimelineSegment(process_id=chosen.id, start=current_time, end=end_time))
        current_time = end_time
        remaining.remove(chosen)

    return timeline


def _simulate_preemptive(processes: list[ProcessInput]) -> list[TimelineSegment]:
    """Only a strictly lower priority number takes the CPU from the running process."""
    remaining = {proc.id: proc.burst for proc in processes}
    timeline: list[TimelineSegment] = []
    current_time = 0
    running: ProcessInput | None = None

    while any(rem > 0 for rem in remaining.values()):
        unfinished = [proc for proc in processes if remaining[proc.id] > 0]
        ready = [proc for proc in unfinished if proc.arrival <= current_time]

        if not ready:
            next_arrival = min(proc.arrival for proc in unfinished)
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=next_arrival))
            current_time = next_arrival
            running = None
            continue

        best = min(ready, key=_rank)
        if running is None or remaining[running.id] == 0 or _priority(best) < _priority(running):
            running = best

        completion_time = current_time + remaining[running.id]
        future_arrivals = [proc.arrival for proc in unfinished if proc.arrival > current_time]
        next_event = (
            min(completion_time, min(future_arrivals)) if future_arrivals else completion_time
        )

        timeline.append(TimelineSegment(process_id=running.id, start=current_time, end=next_event))
        remaining[running.id] -= next_event - current_time
        current_time = next_event

    return timeline
