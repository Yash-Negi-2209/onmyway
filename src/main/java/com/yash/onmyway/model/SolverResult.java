package com.yash.onmyway.model;

import java.util.List;

public class SolverResult {
    public List<Integer> orderedIndices;
    public List<Long> arrivalSeconds;

    public SolverResult(List<Integer> orderedIndices, List<Long> arrivalSeconds) {
        this.orderedIndices = orderedIndices;
        this.arrivalSeconds = arrivalSeconds;
    }
}