package com.smartqueue.dto;

import com.smartqueue.model.QueueEntry;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

public class QueueDTOs {

    @Data
    public static class JoinRequest {
        private String name;
        private String phone;
        private String email;
        private String serviceType;
        private String notes;
        private QueueEntry.Priority priority;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatsResponse {
        private long waiting;
        private long serving;
        private long called;
        private long completed;
        private long total;
        private long avgWaitMinutes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String pin;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginResponse {
        private String token;
        private String role;
        private String message;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RejoinResponse {
        private QueueEntry entry;
        private String explanation;
        private int position;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WebSocketMessage {
        private String type;
        private Object payload;
    }
}
