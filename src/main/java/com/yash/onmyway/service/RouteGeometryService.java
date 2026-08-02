package com.yash.onmyway.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.yash.onmyway.client.OsrmClient;
import com.yash.onmyway.exception.RouteOptimizationException;
import com.yash.onmyway.model.Stop;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.rest.client.inject.RestClient;

import java.util.List;
import java.util.stream.Collectors;

@ApplicationScoped
public class RouteGeometryService {

    @RestClient
    OsrmClient osrmClient;

    public JsonNode getRouteGeometry(List<Stop> orderedStops) {
        String coords = orderedStops.stream()
                .map(s -> s.lng + "," + s.lat)
                .collect(Collectors.joining(";"));

        JsonNode response;
        try {
            response = osrmClient.getRoute(coords, "full", "geojson");
        } catch (Exception e) {
            throw new RouteOptimizationException("Could not reach OSRM to fetch route geometry: " + e.getMessage(), e);
        }

        if (response.has("code") && !"Ok".equals(response.get("code").asText())) {
            throw new RouteOptimizationException("OSRM could not compute route geometry: " + response.get("code").asText());
        }

        return response;
    }
}