from app.schemas import ProcessInput, SimulationRequest, TimelineSegment


def _priority(proc: ProcessInput) -> int:
    return proc.priority if proc.priority is not None else 0


def _rank(proc: ProcessInput) -> tuple[int, int, int]:
    return (_priority(proc), proc.arrival, proc.id)


def simulate_priority(request: SimulationRequest) -> list[TimelineSegment]:
    """Priority Scheduling (lower number wins). Ties break by arrival time, then process ID."""
    processes = request.processes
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
            continue

        running = _select_process(ready, running, remaining, request.preemptive)
        end_time = _run_until(running, current_time, remaining, unfinished, request.preemptive)

        timeline.append(TimelineSegment(process_id=running.id, start=current_time, end=end_time))
        remaining[running.id] -= end_time - current_time
        current_time = end_time

    return timeline


def _select_process(
    ready: list[ProcessInput],
    running: ProcessInput | None,
    remaining: dict[int, int],
    preemptive: bool,
) -> ProcessInput:
    best = min(ready, key=_rank)
    if running is None or remaining[running.id] == 0:
        return best
    if preemptive and _priority(best) < _priority(running):
        return best
    return running


def _run_until(
    running: ProcessInput,
    current_time: int,
    remaining: dict[int, int],
    unfinished: list[ProcessInput],
    preemptive: bool,
) -> int:
    finish_time = current_time + remaining[running.id]
    if not preemptive:
        return finish_time
    next_arrivals = [proc.arrival for proc in unfinished if proc.arrival > current_time]
    return min([finish_time, *next_arrivals])
