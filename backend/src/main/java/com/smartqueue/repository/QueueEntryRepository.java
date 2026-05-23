package com.smartqueue.repository;

import com.smartqueue.model.QueueEntry;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface QueueEntryRepository extends MongoRepository<QueueEntry, String> {

    List<QueueEntry> findByStatusOrderByPositionAsc(QueueEntry.QueueStatus status);

    List<QueueEntry> findByStatusInOrderByPositionAsc(List<QueueEntry.QueueStatus> statuses);

    Optional<QueueEntry> findByToken(String token);

    long countByStatus(QueueEntry.QueueStatus status);

    @Query("{ 'status': 'CALLED', 'calledAt': { $lte: ?0 } }")
    List<QueueEntry> findTimedOutCalledEntries(LocalDateTime cutoff);
}
