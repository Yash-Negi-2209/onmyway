package com.yash.onmyway.model;

import java.util.List;

public class OptimizedRoute {
    public List<Stop> orderedStops;
    public long totalDurationSeconds;
    public long totalDistanceMeters;
    public String geometry;
    public List<Long> estimatedArrivalSeconds; // parallel to orderedStops
}