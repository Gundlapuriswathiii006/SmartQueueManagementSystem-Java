package com.smartqueue.repository;

import com.smartqueue.model.ServiceCounter;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ServiceCounterRepository extends MongoRepository<ServiceCounter, String> {
    List<ServiceCounter> findByActive(boolean active);
}
