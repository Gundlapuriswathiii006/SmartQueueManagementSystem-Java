package com.smartqueue.config;

import com.smartqueue.model.QueueEntry;
import com.smartqueue.model.ServiceCounter;
import com.smartqueue.repository.QueueEntryRepository;
import com.smartqueue.repository.ServiceCounterRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    @Bean
    CommandLineRunner seed(QueueEntryRepository qRepo, ServiceCounterRepository cRepo) {
        return args -> {
            if (cRepo.count() == 0) {
                cRepo.saveAll(List.of(
                    counter("Counter A", "Emergency",    "Dr. Alice Johnson"),
                    counter("Counter B", "Normal Visit", "Dr. Bob Smith"),
                    counter("Counter C", "Billing",      "Carol White"),
                    counter("Counter D", "Premium",      "David Brown")
                ));
                log.info("✅ Seeded 4 service counters");
            }
            if (qRepo.count() == 0) {
                LocalDateTime now = LocalDateTime.now();
                qRepo.saveAll(List.of(
                    entry("Maria Garcia",  "+91-9876543210", "Emergency",    1, QueueEntry.Priority.URGENT,  "Q-ABCD01", now.minusMinutes(15), 0),
                    entry("James Wilson",  "+91-9876543211", "Normal Visit", 2, QueueEntry.Priority.HIGH,    "Q-EFGH02", now.minusMinutes(12), 5),
                    entry("Linda Chen",    "+91-9876543212", "Premium",      3, QueueEntry.Priority.NORMAL,  "Q-IJKL03", now.minusMinutes(10), 10),
                    entry("Robert Davis",  "+91-9876543213", "Billing",      4, QueueEntry.Priority.NORMAL,  "Q-MNOP04", now.minusMinutes(8),  15),
                    entry("Patricia Lee",  "+91-9876543214", "Normal Visit", 5, QueueEntry.Priority.NORMAL,  "Q-QRST05", now.minusMinutes(5),  20)
                ));
                log.info("✅ Seeded 5 sample queue entries");
            }
            log.info("📦 SmartQueue database ready!\n");
        };
    }

    private ServiceCounter counter(String name, String type, String op) {
        ServiceCounter c = new ServiceCounter();
        c.setName(name); c.setServiceType(type); c.setOperatorName(op);
        c.setActive(true); c.setTotalServedToday(0); c.setLastUpdated(LocalDateTime.now());
        return c;
    }

    private QueueEntry entry(String name, String phone, String svc,
                              int pos, QueueEntry.Priority pri, String token,
                              LocalDateTime joinedAt, int waitMin) {
        QueueEntry e = new QueueEntry();
        e.setName(name); e.setPhone(phone); e.setServiceType(svc);
        e.setPosition(pos); e.setPriority(pri); e.setToken(token);
        e.setStatus(QueueEntry.QueueStatus.WAITING);
        e.setJoinedAt(joinedAt); e.setEstimatedWaitMinutes(waitMin);
        e.setNoShowCount(0); e.setReEntryPlacement(false);
        return e;
    }
}
