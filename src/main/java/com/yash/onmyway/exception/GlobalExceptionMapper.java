package com.yash.onmyway.exception;

import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

import java.util.Map;

@Provider
public class GlobalExceptionMapper implements ExceptionMapper<Exception> {
    @Override
    public Response toResponse(Exception exception) {
        int status;
        if (exception instanceof RouteOptimizationException) {
            status = 422; // valid request, but no feasible/computable route
        } else if (exception instanceof WebApplicationException wae) {
            status = wae.getResponse().getStatus(); // preserves 404/400 from NotFoundException, BadRequestException etc.
        } else {
            status = 500;
        }

        String message = exception.getMessage() != null ? exception.getMessage() : "Unexpected error";

        return Response.status(status)
                .entity(Map.of("error", exception.getClass().getSimpleName(), "message", message))
                .type(MediaType.APPLICATION_JSON)
                .build();
    }
}