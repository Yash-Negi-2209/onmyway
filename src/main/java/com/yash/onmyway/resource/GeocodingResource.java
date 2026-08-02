package com.yash.onmyway.resource;

import com.yash.onmyway.model.Stop;
import com.yash.onmyway.service.GeocodingService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

@Path("/api/geocode")
public class GeocodingResource {

    @Inject
    GeocodingService geocodingService;

    @POST
    @Consumes(MediaType.TEXT_PLAIN)
    @Produces(MediaType.APPLICATION_JSON)
    public Stop geocode(String address) {
        return geocodingService.geocode(address);
    }
}