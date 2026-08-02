package com.yash.onmyway.service;

import com.google.ortools.Loader;
import com.google.ortools.constraintsolver.*;
import com.yash.onmyway.exception.RouteOptimizationException;
import com.yash.onmyway.model.SolverResult;
import com.yash.onmyway.model.Stop;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class RouteSolverService {

    static {
        Loader.loadNativeLibraries();
    }

    private static final long HORIZON_SECONDS = 24 * 3600;

    public SolverResult solve(long[][] durationMatrix, int depotIndex, List<Stop> stopsInMatrixOrder) {
        int numStops = durationMatrix.length;

        RoutingIndexManager manager = new RoutingIndexManager(numStops, 1, depotIndex);
        RoutingModel routing = new RoutingModel(manager);

        int transitCallbackIndex = routing.registerTransitCallback((fromIndex, toIndex) -> {
            int fromNode = manager.indexToNode(fromIndex);
            int toNode = manager.indexToNode(toIndex);
            long travelTime = durationMatrix[fromNode][toNode];

            Integer serviceTime = stopsInMatrixOrder.get(fromNode).serviceTimeSeconds;
            long serviceSeconds = (serviceTime != null) ? serviceTime : 0;

            return travelTime + serviceSeconds;
        });
        routing.setArcCostEvaluatorOfAllVehicles(transitCallbackIndex);

        // Always add a Time dimension — it lets us report arrival times even when no
        // window is set, and constrains the search further wherever a stop has one.
        routing.addDimension(transitCallbackIndex, HORIZON_SECONDS, HORIZON_SECONDS, false, "Time");
        RoutingDimension timeDimension = routing.getMutableDimension("Time");

        for (int nodeIndex = 0; nodeIndex < numStops; nodeIndex++) {
            Stop stop = stopsInMatrixOrder.get(nodeIndex);
            long index = manager.nodeToIndex(nodeIndex);
            if (stop.windowStartSeconds != null && stop.windowEndSeconds != null) {
                timeDimension.cumulVar(index).setRange(stop.windowStartSeconds, stop.windowEndSeconds);
            }
        }

        RoutingSearchParameters searchParameters = main.defaultRoutingSearchParameters().toBuilder()
                .setFirstSolutionStrategy(FirstSolutionStrategy.Value.PATH_CHEAPEST_ARC)
                .build();

        Assignment solution = routing.solveWithParameters(searchParameters);
        if (solution == null) {
            throw new RouteOptimizationException(
                    "No feasible route found. If you set delivery time windows, check they leave " +
                            "enough travel time between stops — tight or conflicting windows make the problem unsolvable.");
        }

        List<Integer> order = new ArrayList<>();
        List<Long> arrivalTimes = new ArrayList<>();
        long index = routing.start(0);
        while (!routing.isEnd(index)) {
            order.add(manager.indexToNode(index));
            arrivalTimes.add(solution.min(timeDimension.cumulVar(index)));
            index = solution.value(routing.nextVar(index));
        }
        order.add(manager.indexToNode(index));
        arrivalTimes.add(solution.min(timeDimension.cumulVar(index)));

        return new SolverResult(order, arrivalTimes);
    }
}