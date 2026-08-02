package com.yash.onmyway.client;

import com.yash.onmyway.model.NominatimResult;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;
import org.eclipse.microprofile.rest.client.annotation.ClientHeaderParam;

import java.util.List;

@RegisterRestClient(configKey = "nominatim")
@Path("/search")
// Nominatim's usage policy requires a real identifying User-Agent, or requests get blocked
@ClientHeaderParam(name = "User-Agent", value = "onmyway-route-optimizer/1.0")
public interface NominatimClient {

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    List<NominatimResult> search(@QueryParam("q") String query,
                                 @QueryParam("format") String format,
                                 @QueryParam("limit") int limit);
}