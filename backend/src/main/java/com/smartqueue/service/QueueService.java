package com.smartqueue.service;

import com.smartqueue.dto.QueueDTOs.*;
import com.smartqueue.model.QueueEntry;
import com.smartqueue.model.QueueEntry.QueueStatus;
import com.smartqueue.model.QueueEntry.Priority;
import com.smartqueue.repository.QueueEntryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class QueueService {

    private final QueueEntryRepository      repo;
    private final SimpMessagingTemplate     ws;
    private final AdaptiveReEntryAlgorithm  algorithm;

    @Value("${app.queue.notification-threshold:3}")
    private int notificationThreshold;

    @Value("${app.queue.avg-service-minutes:5}")
    private int avgServiceMinutes;

    @Value("${app.queue.noshow-timeout-seconds:10}")
    private int noShowTimeoutSeconds;

    // ── JOIN QUEUE ────────────────────────────────────────
    public QueueEntry joinQueue(JoinRequest req) {
        List<QueueEntry> waiting = getWaiting();

        // Emergency auto-upgrades to URGENT
        Priority priority = req.getPriority() != null ? req.getPriority() : Priority.NORMAL;
        if ("Emergency".equals(req.getServiceType())) priority = Priority.URGENT;

        int position = calcPosition(waiting, priority);
        if (priority != Priority.NORMAL) shiftDown(waiting, position);

        QueueEntry entry = new QueueEntry();
        entry.setName(req.getName());
        entry.setPhone(req.getPhone() != null ? req.getPhone() : "");
        entry.setEmail(req.getEmail() != null ? req.getEmail() : "");
        entry.setServiceType(req.getServiceType() != null ? req.getServiceType() : "Normal Visit");
        entry.setNotes(req.getNotes() != null ? req.getNotes() : "");
        entry.setPriority(priority);
        entry.setStatus(QueueStatus.WAITING);
        entry.setToken(generateToken());
        entry.setPosition(position);
        entry.setEstimatedWaitMinutes((position - 1) * avgServiceMinutes);
        entry.setJoinedAt(LocalDateTime.now());
        entry.setNoShowCount(0);
        entry.setReEntryPlacement(false);

        QueueEntry saved = repo.save(entry);
        log.info("Joined: {} | token={} | pos=#{}", saved.getName(), saved.getToken(), saved.getPosition());
        broadcastUpdate();
        return saved;
    }

    // ── REJOIN — Adaptive Re-Entry Algorithm ──────────────
    public RejoinResponse rejoinQueue(String originalToken) {
        QueueEntry original = repo.findByToken(originalToken)
            .orElseThrow(() -> new RuntimeException("Token not found: " + originalToken));

        if (original.getStatus() != QueueStatus.NO_SHOW)
            throw new RuntimeException("Entry is not a no-show (status=" + original.getStatus() + ")");

        List<QueueEntry> waiting = getWaiting();
        int fairPosition   = algorithm.calculateReEntryPosition(original, waiting);
        String explanation = algorithm.buildExplanation(original, fairPosition, waiting.size());

        shiftDown(waiting, fairPosition);

        QueueEntry reEntry = new QueueEntry();
        reEntry.setName(original.getName());
        reEntry.setPhone(original.getPhone());
        reEntry.setEmail(original.getEmail());
        reEntry.setServiceType(original.getServiceType());
        reEntry.setNotes(original.getNotes());
        reEntry.setPriority(original.getPriority());
        reEntry.setStatus(QueueStatus.WAITING);
        reEntry.setToken(generateToken());
        reEntry.setPosition(fairPosition);
        reEntry.setEstimatedWaitMinutes((fairPosition - 1) * avgServiceMinutes);
        reEntry.setJoinedAt(LocalDateTime.now());
        reEntry.setNoShowCount(original.getNoShowCount() + 1);
        reEntry.setTotalWaitedMinutes(original.getTotalWaitedMinutes());
        reEntry.setReEntryFromToken(originalToken);
        reEntry.setReEntryPlacement(true);

        QueueEntry saved = repo.save(reEntry);
        log.info("Re-entry: {} → token={} pos=#{} | {}", original.getName(), saved.getToken(), fairPosition, explanation);

        ws.convertAndSend("/topic/queue/" + saved.getToken(),
            new WebSocketMessage("RE_ENTRY_PLACED", Map.of(
                "message", explanation, "newToken", saved.getToken(),
                "position", fairPosition, "explanation", explanation)));

        broadcastUpdate();
        return new RejoinResponse(saved, explanation, fairPosition);
    }

    // ── CALL NEXT ─────────────────────────────────────────
    public QueueEntry callNext() {
        List<QueueEntry> waiting = getWaiting();
        if (waiting.isEmpty()) throw new RuntimeException("No customers waiting");

        QueueEntry next = waiting.get(0);
        next.setStatus(QueueStatus.CALLED);
        next.setCalledAt(LocalDateTime.now());
        QueueEntry updated = repo.save(next);

        ws.convertAndSend("/topic/queue/" + next.getToken(),
            new WebSocketMessage("CALLED", Map.of(
                "message", "It's your turn! Please proceed to the counter.",
                "token", next.getToken(), "name", next.getName())));

        log.info("Called: {} ({})", next.getName(), next.getToken());
        broadcastUpdate();
        checkNearTurn();
        return updated;
    }

    // ── START SERVING ─────────────────────────────────────
    public QueueEntry startServing(String id) {
        QueueEntry e = getOrThrow(id);
        e.setStatus(QueueStatus.SERVING);
        QueueEntry saved = repo.save(e);
        broadcastUpdate();
        return saved;
    }

    // ── COMPLETE ──────────────────────────────────────────
    public QueueEntry complete(String id) {
        QueueEntry e = getOrThrow(id);
        e.setStatus(QueueStatus.COMPLETED);
        e.setServedAt(LocalDateTime.now());
        QueueEntry saved = repo.save(e);
        recalcPositions();
        broadcastUpdate();
        checkNearTurn();
        return saved;
    }

    // ── CANCEL ────────────────────────────────────────────
    public QueueEntry cancel(String id) {
        QueueEntry e = getOrThrow(id);
        e.setStatus(QueueStatus.CANCELLED);
        QueueEntry saved = repo.save(e);
        recalcPositions();
        broadcastUpdate();
        return saved;
    }

    // ── NO SHOW (manual) ──────────────────────────────────
    public QueueEntry markNoShow(String id) {
        QueueEntry e = getOrThrow(id);
        e.setStatus(QueueStatus.NO_SHOW);
        e.setNoShowAt(LocalDateTime.now());
        e.setNoShowCount(e.getNoShowCount() + 1);
        QueueEntry saved = repo.save(e);
        recalcPositions();
        broadcastUpdate();
        return saved;
    }

    // ── PRIORITY ──────────────────────────────────────────
    public QueueEntry updatePriority(String id, Priority priority) {
        QueueEntry e = getOrThrow(id);
        e.setPriority(priority);
        QueueEntry saved = repo.save(e);
        recalcPositions();
        broadcastUpdate();
        return saved;
    }

    // ── AUTO NO-SHOW TIMER ────────────────────────────────
    @Scheduled(fixedRate = 1000)
    public void autoNoShowCheck() {
        LocalDateTime cutoff = LocalDateTime.now().minusSeconds(noShowTimeoutSeconds);
        List<QueueEntry> timedOut = repo.findTimedOutCalledEntries(cutoff);

        for (QueueEntry entry : timedOut) {
            entry.setStatus(QueueStatus.NO_SHOW);
            entry.setNoShowAt(LocalDateTime.now());
            entry.setNoShowCount(entry.getNoShowCount() + 1);
            repo.save(entry);

            log.info("Auto no-show: {} ({})", entry.getName(), entry.getToken());

            ws.convertAndSend("/topic/queue/" + entry.getToken(),
                new WebSocketMessage("MISSED", Map.of(
                    "token", entry.getToken(),
                    "name", entry.getName(),
                    "message", "You missed your call! Click Rejoin to re-enter using the fair re-entry algorithm.")));

            recalcPositions();
            broadcastUpdate();
            checkNearTurn();
        }
    }

    // ── STATS ─────────────────────────────────────────────
    public StatsResponse getStats() {
        long waiting   = repo.countByStatus(QueueStatus.WAITING);
        long serving   = repo.countByStatus(QueueStatus.SERVING);
        long called    = repo.countByStatus(QueueStatus.CALLED);
        long completed = repo.countByStatus(QueueStatus.COMPLETED);
        return new StatsResponse(waiting, serving, called, completed,
            waiting + serving + called + completed, waiting * avgServiceMinutes);
    }

    // ── GETTERS ───────────────────────────────────────────
    public List<QueueEntry> getActiveQueue() {
        return repo.findByStatusInOrderByPositionAsc(
            Arrays.asList(QueueStatus.WAITING, QueueStatus.CALLED, QueueStatus.SERVING));
    }

    public List<QueueEntry> getWaiting() {
        return repo.findByStatusOrderByPositionAsc(QueueStatus.WAITING);
    }

    public Optional<QueueEntry> getByToken(String token) {
        return repo.findByToken(token);
    }

    public Optional<QueueEntry> getById(String id) {
        return repo.findById(id);
    }

    // ── BROADCAST ─────────────────────────────────────────
    @Scheduled(fixedRate = 30000)
    public void broadcastStats() {
        ws.convertAndSend("/topic/stats",
            new WebSocketMessage("STATS_UPDATE", getStats()));
    }

    public void broadcastUpdate() {
        ws.convertAndSend("/topic/queue-updates",
            new WebSocketMessage("QUEUE_UPDATE",
                Map.of("queue", getActiveQueue(), "stats", getStats())));
    }

    private void checkNearTurn() {
        getWaiting().stream()
            .filter(e -> e.getPosition() <= notificationThreshold && e.getPosition() > 0)
            .forEach(e -> ws.convertAndSend("/topic/queue/" + e.getToken(),
                new WebSocketMessage("NEAR_TURN", Map.of(
                    "message", "Almost your turn! " + e.getPosition() + " person(s) ahead.",
                    "position", e.getPosition(), "name", e.getName()))));
    }

    // ── HELPERS ───────────────────────────────────────────
    private void recalcPositions() {
        List<QueueEntry> waiting = getWaiting();
        for (int i = 0; i < waiting.size(); i++) {
            waiting.get(i).setPosition(i + 1);
            waiting.get(i).setEstimatedWaitMinutes(i * avgServiceMinutes);
        }
        if (!waiting.isEmpty()) repo.saveAll(waiting);
    }

    private void shiftDown(List<QueueEntry> entries, int fromPos) {
        entries.stream()
            .filter(e -> e.getPosition() >= fromPos)
            .forEach(e -> { e.setPosition(e.getPosition() + 1); });
        repo.saveAll(entries);
    }

    private int calcPosition(List<QueueEntry> waiting, Priority priority) {
        if (priority == Priority.URGENT) return 1;
        if (priority == Priority.HIGH) {
            long urgent = waiting.stream().filter(e -> e.getPriority() == Priority.URGENT).count();
            return (int) urgent + 1;
        }
        return waiting.size() + 1;
    }

    private QueueEntry getOrThrow(String id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Entry not found: " + id));
    }

    private String generateToken() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        StringBuilder t = new StringBuilder("Q-");
        Random r = new Random();
        for (int i = 0; i < 6; i++) t.append(chars.charAt(r.nextInt(chars.length())));
        return t.toString();
    }
}
