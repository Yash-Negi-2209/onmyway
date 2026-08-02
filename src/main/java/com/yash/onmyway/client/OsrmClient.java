package com.yash.onmyway.client;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.QueryParam;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;

@RegisterRestClient(configKey = "osrm")
public interface OsrmClient {

    @GET
    @Path("/table/v1/driving/{coordinates}")
    JsonNode getMatrix(@PathParam("coordinates") String coordinates,
                       @QueryParam("annotations") String annotations);

    @GET
    @Path("/route/v1/driving/{coordinates}")
    JsonNode getRoute(@PathParam("coordinates") String coordinates,
                      @QueryParam("overview") String overview,
                      @QueryParam("geometries") String geometries);
}