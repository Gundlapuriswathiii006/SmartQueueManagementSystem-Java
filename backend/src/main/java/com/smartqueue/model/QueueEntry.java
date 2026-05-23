package com.smartqueue.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "queue_entries")
public class QueueEntry {

    @Id
    private String id;

    private String name;
    private String phone;
    private String email;
    private String serviceType;
    private int position;
    private QueueStatus status;
    private Priority priority;

    @Indexed(unique = true)
    private String token;

    private String notes;
    private int estimatedWaitMinutes;

    private LocalDateTime joinedAt;
    private LocalDateTime calledAt;
    private LocalDateTime servedAt;

    // ── Adaptive Re-Entry Algorithm fields ──────────────
    private int     noShowCount        = 0;
    private LocalDateTime noShowAt;
    private String  reEntryFromToken;
    private int     totalWaitedMinutes = 0;
    private double  reEntryScore       = 0.0;
    private boolean reEntryPlacement   = false;

    public enum QueueStatus {
        WAITING, CALLED, SERVING, COMPLETED, CANCELLED, NO_SHOW
    }

    public enum Priority {
        NORMAL, HIGH, URGENT
    }
}
