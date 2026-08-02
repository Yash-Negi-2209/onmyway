package com.yash.onmyway.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class NominatimResult {
    public String lat;
    public String lon;
    public String display_name;
}