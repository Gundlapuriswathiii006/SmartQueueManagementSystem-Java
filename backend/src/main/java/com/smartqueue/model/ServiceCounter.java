package com.smartqueue.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@Document(collection = "service_counters")
public class ServiceCounter {
    @Id private String id;
    private String name;
    private String serviceType;
    private boolean active;
    private String currentEntryId;
    private int totalServedToday;
    private String operatorName;
    private LocalDateTime lastUpdated;
}
