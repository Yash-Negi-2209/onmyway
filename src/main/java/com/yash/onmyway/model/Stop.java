package com.yash.onmyway.model;

public class Stop {
    public String id;
    public String label;
    public double lat;
    public double lng;

    public Integer windowStartSeconds;
    public Integer windowEndSeconds;

    // Time spent at this stop doing the actual delivery (parking, handoff, etc).
    // Defaults to 0 if not set — depot typically has 0.
    public Integer serviceTimeSeconds = 300; // default 5 min, frontend can override per stop

    public Stop() {}

    public Stop(String label, double lat, double lng) {
        this.label = label;
        this.lat = lat;
        this.lng = lng;
    }
}