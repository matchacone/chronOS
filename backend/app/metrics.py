from app.schemas import (
    AlgorithmId,
    ProcessInput,
    ProcessMetrics,
    SimulationResponse,
    SimulationSummary,
    TimelineSegment,
)


def merge_timeline(segments: list[TimelineSegment]) -> list[TimelineSegment]:
    """Merge adjacent segments with the same process_id and drop zero-length segments."""
    merged: list[TimelineSegment] = []
    for seg in segments:
        if seg.end <= seg.start:
            continue
        if merged and merged[-1].process_id == seg.process_id and merged[-1].end == seg.start:
            merged[-1] = TimelineSegment(
                process_id=seg.process_id,
                start=merged[-1].start,
                end=seg.end,
            )
        else:
            merged.append(seg)
    return merged


def build_simulation_response(
    algorithm: AlgorithmId,
    processes: list[ProcessInput],
    raw_timeline: list[TimelineSegment],
) -> SimulationResponse:
    timeline = merge_timeline(raw_timeline)

    first_start: dict[int, int] = {}
    last_end: dict[int, int] = {}
    busy_time = 0
    context_switches = 0
    previous_pid: int | None = None

    for seg in timeline:
        if seg.process_id is None:
            continue

        busy_time += seg.end - seg.start
        if seg.process_id not in first_start:
            first_start[seg.process_id] = seg.start
        last_end[seg.process_id] = seg.end

        if previous_pid is not None and previous_pid != seg.process_id:
            context_switches += 1
        previous_pid = seg.process_id

    process_metrics: list[ProcessMetrics] = []
    for proc in processes:
        start_time = first_start[proc.id]
        completion_time = last_end[proc.id]
        turnaround_time = completion_time - proc.arrival
        waiting_time = turnaround_time - proc.burst
        response_time = start_time - proc.arrival
        process_metrics.append(
            ProcessMetrics(
                id=proc.id,
                arrival=proc.arrival,
                burst=proc.burst,
                priority=proc.priority,
                start_time=start_time,
                completion_time=completion_time,
                turnaround_time=turnaround_time,
                waiting_time=waiting_time,
                response_time=response_time,
            )
        )

    count = len(process_metrics)
    total_time = timeline[-1].end if timeline else 0

    summary = SimulationSummary(
        avg_turnaround_time=round(sum(p.turnaround_time for p in process_metrics) / count, 4),
        avg_waiting_time=round(sum(p.waiting_time for p in process_metrics) / count, 4),
        avg_response_time=round(sum(p.response_time for p in process_metrics) / count, 4),
        cpu_utilization=round(busy_time / total_time, 4) if total_time > 0 else 0.0,
        throughput=round(count / total_time, 4) if total_time > 0 else 0.0,
        total_time=total_time,
        context_switches=context_switches,
    )

    return SimulationResponse(
        algorithm=algorithm,
        timeline=timeline,
        processes=process_metrics,
        summary=summary,
    )
