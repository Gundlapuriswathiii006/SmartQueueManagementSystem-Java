package com.smartqueue.service;

import com.smartqueue.model.QueueEntry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

/**
 * ════════════════════════════════════════════════════════════
 *  ADAPTIVE RE-ENTRY ALGORITHM — Weighted Scoring
 * ════════════════════════════════════════════════════════════
 *
 *  score = α×(1-waitCredit) + β×decayFactor + γ×penaltyFactor
 *
 *  α = 0.45 (Wait Credit   — how long they originally waited)
 *  β = 0.40 (Time Decay    — how quickly they returned)
 *  γ = 0.15 (Penalty       — repeat no-show history)
 *
 *  reEntryPosition = 1 + floor(score × queueSize)
 */
@Slf4j
@Component
public class AdaptiveReEntryAlgorithm {

    @Value("${app.queue.grace-window-minutes:10}")
    private int graceWindowMinutes;

    @Value("${app.queue.avg-service-minutes:5}")
    private int avgServiceMinutes;

    private static final double WEIGHT_WAIT_CREDIT  = 0.45;
    private static final double WEIGHT_DECAY        = 0.40;
    private static final double WEIGHT_PENALTY      = 0.15;
    private static final double REPEAT_PENALTY_STEP = 0.25;
    private static final double SCORE_FLOOR         = 0.02;

    public int calculateReEntryPosition(QueueEntry noShowEntry, List<QueueEntry> waitingQueue) {
        int queueSize = waitingQueue.size();
        if (queueSize == 0) return 1;

        LocalDateTime now        = LocalDateTime.now();
        LocalDateTime noShowTime = noShowEntry.getNoShowAt() != null ? noShowEntry.getNoShowAt() : now;
        LocalDateTime joinTime   = noShowEntry.getJoinedAt() != null ? noShowEntry.getJoinedAt() : now.minusMinutes(1);

        // ── Factor 1: Wait Credit (α = 0.45) ─────────────────
        long minutesWaited     = Duration.between(joinTime, noShowTime).toMinutes();
        long expectedWaitTotal = (long) queueSize * avgServiceMinutes;
        double waitCredit      = expectedWaitTotal > 0 ? Math.min(1.0, (double) minutesWaited / expectedWaitTotal) : 0.5;
        double waitComponent   = WEIGHT_WAIT_CREDIT * (1.0 - waitCredit);

        // ── Factor 2: Time Decay (β = 0.40) ──────────────────
        long minutesSinceNoShow = Duration.between(noShowTime, now).toMinutes();
        double decayFactor      = Math.min(1.0, (double) minutesSinceNoShow / graceWindowMinutes);
        double decayComponent   = WEIGHT_DECAY * decayFactor;

        // ── Factor 3: Penalty (γ = 0.15) ─────────────────────
        int priorNoShows        = Math.max(0, noShowEntry.getNoShowCount() - 1);
        double penaltyFactor    = Math.min(1.0, priorNoShows * REPEAT_PENALTY_STEP);
        double penaltyComponent = WEIGHT_PENALTY * penaltyFactor;

        // ── Final Score ───────────────────────────────────────
        double score = waitComponent + decayComponent + penaltyComponent;
        score = Math.max(SCORE_FLOOR, Math.min(1.0, score));

        int position = 1 + (int) Math.floor(score * queueSize);
        position = Math.max(1, Math.min(queueSize, position));

        log.info("""
            [ReEntry] '{}' (token={})
              Queue size        : {}
              Minutes waited    : {}
              Minutes since N/S : {}
              Prior no-shows    : {}
              Wait credit       : {:.3f} → {:.3f}
              Decay factor      : {:.3f} → {:.3f}
              Penalty factor    : {:.3f} → {:.3f}
              Final score       : {:.3f}
              Re-entry position : #{}""",
            noShowEntry.getName(), noShowEntry.getToken(),
            queueSize, minutesWaited, minutesSinceNoShow, priorNoShows,
            waitCredit, waitComponent, decayFactor, decayComponent,
            penaltyFactor, penaltyComponent, score, position);

        return position;
    }

    public String buildExplanation(QueueEntry entry, int position, int queueSize) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime noShowTime = entry.getNoShowAt() != null ? entry.getNoShowAt() : now;
        long minutesSince = Duration.between(noShowTime, now).toMinutes();
        int prior = entry.getNoShowCount();

        if (minutesSince <= 2)
            return String.format("You returned quickly! Placed at position %d of %d (near the front).", position, queueSize);
        if (minutesSince <= graceWindowMinutes)
            return String.format("Re-entered within %d min grace window. Position %d of %d.", graceWindowMinutes, position, queueSize);
        if (prior > 1)
            return String.format("Position %d of %d. Note: %d prior no-show(s) added a penalty.", position, queueSize, prior - 1);
        return String.format("Placed at position %d of %d based on your original wait time.", position, queueSize);
    }
}
