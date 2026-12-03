from app.schemas import SimulationRequest, TimelineSegment


def simulate_hrrn(request: SimulationRequest) -> list[TimelineSegment]:
    """"Highest Response Ratio Next (strictly non-preemptive). Ties breaks by Response Ratio, then First Come First Serve, then shortest job, until PID"""
    remaining = list(request.processes)
    timeline: list[TimelineSegment] = []
    curr_time = 0

    while remaining:

        #Check if there is a process is in the current time
        ready = [process for process in remaining if process.arrival <= curr_time]

        #If there is none, jump to the next one (first come)
        if not ready:

            #find the process that arrives first
            next = min(process.arrival for process in remaining)

            #add an idle state from the current time up to the arrival of the next lowest arrival process
            timeline.append(TimelineSegment(process_id=None, start=curr_time, end=next))

            #jump current time to the arrival of the arrival of the next lowest arrival process
            curr_time = next

            #sets the list of processes that have arrived by the current tine
            ready = [process for process in remaining if process.arrival <= curr_time]

        #selects the current process by checking highest frequency, then arrival, then burst time, then PID
        curr_process = min(ready, key=lambda process: (-(((curr_time - process.arrival) + process.burst)/process.burst), process.arrival, process.burst, process.id))

        #sets when the current process will end
        end_time = curr_time + curr_process.burst

        #adds the current process to the gant chart
        timeline.append(TimelineSegment(process_id=curr_process.id, start=curr_time, end=end_time))

        #set the new current time to when the process is done
        curr_time = end_time

        #remove the current process from the queue
        remaining.remove(curr_process)

    return timeline