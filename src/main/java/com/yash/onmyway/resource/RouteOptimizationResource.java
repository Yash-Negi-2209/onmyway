package com.yash.onmyway.resource;

import com.fasterxml.jackson.databind.JsonNode;
import com.yash.onmyway.model.*;
import com.yash.onmyway.service.*;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Path("/api/optimize")
public class RouteOptimizationResource {

    @Inject MatrixService matrixService;
    @Inject RouteSolverService solverService;
    @Inject RouteGeometryService geometryService;

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public OptimizedRoute optimize(RouteRequest request) {
        if (request == null || request.depot == null || request.stops == null || request.stops.isEmpty()) {
            throw new BadRequestException("Request must include a depot and at least one stop.");
        }

        List<Stop> allStops = new ArrayList<>();
        allStops.add(request.depot);
        allStops.addAll(request.stops);

        DistanceMatrix matrix = matrixService.buildMatrix(allStops);
        SolverResult solverResult = solverService.solve(matrix.durations, 0, allStops);

        List<Stop> orderedStops = solverResult.orderedIndices.stream()
                .map(allStops::get)
                .collect(Collectors.toList());

        JsonNode routeGeo = geometryService.getRouteGeometry(orderedStops);
        JsonNode routeInfo = routeGeo.get("routes").get(0);

        OptimizedRoute result = new OptimizedRoute();
        result.orderedStops = orderedStops;
        result.geometry = routeInfo.get("geometry").toString();
        result.totalDurationSeconds = Math.round(routeInfo.get("duration").asDouble());
        result.totalDistanceMeters = Math.round(routeInfo.get("distance").asDouble());
        result.estimatedArrivalSeconds = solverResult.arrivalSeconds;

        return result;
    }
}