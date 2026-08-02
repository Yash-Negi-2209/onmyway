package com.yash.onmyway.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.yash.onmyway.client.OsrmClient;
import com.yash.onmyway.exception.RouteOptimizationException;
import com.yash.onmyway.model.DistanceMatrix;
import com.yash.onmyway.model.Stop;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.rest.client.inject.RestClient;

import java.util.List;
import java.util.stream.Collectors;

@ApplicationScoped
public class MatrixService {

    @RestClient
    OsrmClient osrmClient;

    public DistanceMatrix buildMatrix(List<Stop> stops) {
        String coords = stops.stream()
                .map(s -> s.lng + "," + s.lat)
                .collect(Collectors.joining(";"));

        JsonNode response;
        try {
            response = osrmClient.getMatrix(coords, "duration,distance");
        } catch (Exception e) {
            throw new RouteOptimizationException("Could not reach OSRM to compute the distance matrix: " + e.getMessage(), e);
        }

        if (response.has("code") && !"Ok".equals(response.get("code").asText())) {
            throw new RouteOptimizationException("OSRM could not compute a matrix for the given points: " + response.get("code").asText());
        }

        JsonNode durationsNode = response.get("durations");
        JsonNode distancesNode = response.get("distances");
        if (durationsNode == null || distancesNode == null) {
            throw new RouteOptimizationException("OSRM response was missing distance/duration data.");
        }

        int n = stops.size();
        long[][] durations = new long[n][n];
        long[][] distances = new long[n][n];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                durations[i][j] = Math.round(durationsNode.get(i).get(j).asDouble());
                distances[i][j] = Math.round(distancesNode.get(i).get(j).asDouble());
            }
        }

        DistanceMatrix matrix = new DistanceMatrix();
        matrix.durations = durations;
        matrix.distances = distances;
        return matrix;
    }
}