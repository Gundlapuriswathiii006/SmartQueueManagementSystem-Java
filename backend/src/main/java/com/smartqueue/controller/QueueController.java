package com.smartqueue.controller;

import com.smartqueue.dto.QueueDTOs.*;
import com.smartqueue.model.QueueEntry;
import com.smartqueue.service.QueueService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/queue")
@RequiredArgsConstructor
public class QueueController {

    private final QueueService queueService;

    // ── PUBLIC endpoints (customers) ─────────────────────

    @PostMapping("/join")
    public ResponseEntity<QueueEntry> join(@RequestBody JoinRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(queueService.joinQueue(req));
    }

    @PostMapping("/rejoin/{token}")
    public ResponseEntity<?> rejoin(@PathVariable String token) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(queueService.rejoinQueue(token));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/token/{token}")
    public ResponseEntity<QueueEntry> getByToken(@PathVariable String token) {
        return queueService.getByToken(token.toUpperCase())
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats")
    public ResponseEntity<StatsResponse> stats() {
        return ResponseEntity.ok(queueService.getStats());
    }

    // ── STAFF-ONLY endpoints ──────────────────────────────

    @GetMapping("/active")
    public ResponseEntity<List<QueueEntry>> active() {
        return ResponseEntity.ok(queueService.getActiveQueue());
    }

    @GetMapping("/waiting")
    public ResponseEntity<List<QueueEntry>> waiting() {
        return ResponseEntity.ok(queueService.getWaiting());
    }

    @GetMapping("/{id}")
    public ResponseEntity<QueueEntry> getById(@PathVariable String id) {
        return queueService.getById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/call-next")
    public ResponseEntity<?> callNext() {
        try { return ResponseEntity.ok(queueService.callNext()); }
        catch (RuntimeException e) { return ResponseEntity.status(404).body(Map.of("error", e.getMessage())); }
    }

    @PatchMapping("/{id}/start-serving")
    public ResponseEntity<QueueEntry> startServing(@PathVariable String id) {
        return ResponseEntity.ok(queueService.startServing(id));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<QueueEntry> complete(@PathVariable String id) {
        return ResponseEntity.ok(queueService.complete(id));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<QueueEntry> cancel(@PathVariable String id) {
        return ResponseEntity.ok(queueService.cancel(id));
    }

    @PatchMapping("/{id}/no-show")
    public ResponseEntity<QueueEntry> noShow(@PathVariable String id) {
        return ResponseEntity.ok(queueService.markNoShow(id));
    }

    @PatchMapping("/{id}/priority")
    public ResponseEntity<QueueEntry> priority(
        @PathVariable String id,
        @RequestParam QueueEntry.Priority priority) {
        return ResponseEntity.ok(queueService.updatePriority(id, priority));
    }
}
