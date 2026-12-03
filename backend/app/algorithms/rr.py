from app.schemas import SimulationRequest, TimelineSegment


def simulate_rr(request: SimulationRequest) -> list[TimelineSegment]:
    """Round Robin (Preemptive). Tie break by arrival time, then process ID"""
    sorted_processes = sorted(request.processes, key=lambda process: (process.arrival, process.id))
    remaining_burst = {process.id: process.burst for process in sorted_processes}
    timeline: list[TimelineSegment] = []
    time_quantum = request.time_quantum
    curr_time = 0
    ready = []
    
    #Keep scheduling until no processes are left to arrive and the ready queue is empty
    while sorted_processes or ready:

        #Move every process that has arrived by the current time into the ready queue
        while sorted_processes and sorted_processes[0].arrival <= curr_time:
            ready.append(sorted_processes.pop(0))

        #If nothing is ready, the CPU is idle until the next arrival
        if not ready:

            #find the earliest arrival among the processes still waiting
            next_arrival = sorted_processes[0].arrival
            #add an idle segment from the current time to that arrival
            timeline.append(TimelineSegment(process_id=None, start=curr_time, end=next_arrival))

            #jump current time to the next arrival
            curr_time = next_arrival
        else:
            
            #take the process at the front of the ready queue
            process = ready.pop(0)

            #run for one full quantum, or only what is left of the burst
            execution_time = min(remaining_burst[process.id], time_quantum)

            #set when this time slice ends
            end_time = curr_time + execution_time

            #add the time slice to the Gantt chart
            timeline.append(TimelineSegment(process_id=process.id, start=curr_time, end=end_time))

            #reduce the process's remaining burst time
            remaining_burst[process.id] -= execution_time

            #move current time to the end of the slice
            curr_time = end_time
             
            #queue any processes that arrived while this slice was running
            while sorted_processes and sorted_processes[0].arrival <= curr_time:
                ready.append(sorted_processes.pop(0))

            #if the process is not finished, put it at the back of the ready queue
            if remaining_burst[process.id] > 0:
                ready.append(process)

    return timeline