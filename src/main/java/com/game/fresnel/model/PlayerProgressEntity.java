package com.game.fresnel.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * JPA entity persisting a keeper's unlocked levels, completed chambers,
 * achievements, and best chamber scores in H2.
 */
@Entity
@Table(name = "player_progress")
public class PlayerProgressEntity {

    @Id
    @Column(length = 64, nullable = false)
    private String playerId;

    @Column(nullable = false, length = 32)
    private String playerName;

    @Column(nullable = false)
    private int highestUnlockedLevel = 1;

    @Column(nullable = false)
    private int currentLevelNumber = 1;

    @Column(nullable = false)
    private int totalScore = 0;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_unlocked_levels", joinColumns = @JoinColumn(name = "player_id"))
    @Column(name = "level_number", nullable = false)
    private Set<Integer> unlockedLevels = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_completed_levels", joinColumns = @JoinColumn(name = "player_id"))
    @Column(name = "level_number", nullable = false)
    private Set<Integer> completedLevels = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_achievements", joinColumns = @JoinColumn(name = "player_id"))
    @Column(name = "achievement_id", nullable = false, length = 64)
    private Set<String> achievements = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_best_scores", joinColumns = @JoinColumn(name = "player_id"))
    @MapKeyColumn(name = "chamber_number")
    @Column(name = "best_score", nullable = false)
    private Map<Integer, Integer> bestScoresByLevel = new LinkedHashMap<>();

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    protected PlayerProgressEntity() {
    }

    public PlayerProgressEntity(String playerId, String playerName) {
        this.playerId = playerId;
        this.playerName = playerName;
        this.highestUnlockedLevel = 1;
        this.currentLevelNumber = 1;
        this.totalScore = 0;
        this.unlockedLevels.add(1);
        this.updatedAt = Instant.now();
    }

    public String getPlayerId() {
        return playerId;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        this.playerName = playerName;
    }

    public int getHighestUnlockedLevel() {
        return highestUnlockedLevel;
    }

    public void setHighestUnlockedLevel(int highestUnlockedLevel) {
        this.highestUnlockedLevel = highestUnlockedLevel;
    }

    public int getCurrentLevelNumber() {
        return currentLevelNumber;
    }

    public void setCurrentLevelNumber(int currentLevelNumber) {
        this.currentLevelNumber = currentLevelNumber;
    }

    public int getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(int totalScore) {
        this.totalScore = totalScore;
    }

    public Set<Integer> getUnlockedLevels() {
        return unlockedLevels;
    }

    public Set<Integer> getCompletedLevels() {
        return completedLevels;
    }

    public Set<String> getAchievements() {
        return achievements;
    }

    public Map<Integer, Integer> getBestScoresByLevel() {
        return bestScoresByLevel;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
