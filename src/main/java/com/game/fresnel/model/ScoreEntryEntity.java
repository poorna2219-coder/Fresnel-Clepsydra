package com.game.fresnel.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * JPA entity persisting chamber completion leaderboard scores in the H2 database.
 */
@Entity
@Table(name = "chamber_scores")
public class ScoreEntryEntity {

    @Id
    @Column(length = 64, nullable = false)
    private String id;

    @Column(nullable = false, length = 32)
    private String playerName;

    @Column(nullable = false)
    private int chamberNumber;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private int timeRemainingSeconds;

    @Column(nullable = false)
    private int movesUsed;

    @Column(nullable = false)
    private Instant recordedAt;

    protected ScoreEntryEntity() {
    }

    public ScoreEntryEntity(
            String id,
            String playerName,
            int chamberNumber,
            int score,
            int timeRemainingSeconds,
            int movesUsed,
            Instant recordedAt
    ) {
        this.id = id;
        this.playerName = playerName;
        this.chamberNumber = chamberNumber;
        this.score = score;
        this.timeRemainingSeconds = timeRemainingSeconds;
        this.movesUsed = movesUsed;
        this.recordedAt = recordedAt;
    }

    public static ScoreEntryEntity fromRecord(ScoreEntry entry) {
        return new ScoreEntryEntity(
                entry.id(),
                entry.playerName(),
                entry.chamberNumber(),
                entry.score(),
                entry.timeRemainingSeconds(),
                entry.movesUsed(),
                entry.recordedAt()
        );
    }

    public ScoreEntry toRecord() {
        return new ScoreEntry(
                id,
                playerName,
                chamberNumber,
                score,
                timeRemainingSeconds,
                movesUsed,
                recordedAt
        );
    }

    public String getId() {
        return id;
    }

    public String getPlayerName() {
        return playerName;
    }

    public int getChamberNumber() {
        return chamberNumber;
    }

    public int getScore() {
        return score;
    }

    public int getTimeRemainingSeconds() {
        return timeRemainingSeconds;
    }

    public int getMovesUsed() {
        return movesUsed;
    }

    public Instant getRecordedAt() {
        return recordedAt;
    }
}
