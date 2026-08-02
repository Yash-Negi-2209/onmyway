package com.yash.onmyway.service;

import com.yash.onmyway.client.NominatimClient;
import com.yash.onmyway.exception.RouteOptimizationException;
import com.yash.onmyway.model.NominatimResult;
import com.yash.onmyway.model.Stop;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.NotFoundException;
import org.eclipse.microprofile.rest.client.inject.RestClient;

import java.util.List;

@ApplicationScoped
public class GeocodingService {

    @RestClient
    NominatimClient nominatimClient;

    public Stop geocode(String address) {
        List<NominatimResult> results;
        try {
            results = nominatimClient.search(address, "json", 1);
        } catch (Exception e) {
            throw new RouteOptimizationException("Could not reach the geocoding service: " + e.getMessage(), e);
        }

        if (results.isEmpty()) {
            throw new NotFoundException("No results found for address: " + address);
        }

        NominatimResult r = results.get(0);
        return new Stop(address, Double.parseDouble(r.lat), Double.parseDouble(r.lon));
    }
}