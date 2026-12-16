package com.game.fresnel.service;

import com.game.fresnel.model.ChamberCompletionRequest;
import com.game.fresnel.model.ChamberLevel;
import com.game.fresnel.model.PlayerProgressEntity;
import com.game.fresnel.model.PlayerProgressResponse;
import com.game.fresnel.model.PlayerProgressUpdateRequest;
import com.game.fresnel.repository.PlayerProgressRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Manages durable player progression in H2: unlocked levels, completed chambers,
 * best scores per level, total campaign score, and unlocked achievements.
 */
@Service
@Transactional
public class PlayerProgressService {

    public static final String DEFAULT_PLAYER_ID = "default-keeper";
    private static final String DEFAULT_PLAYER_NAME = "Lighthouse Keeper";

    private final PlayerProgressRepository progressRepository;
    private final ChamberService chamberService;
    private final ScoreService scoreService;

    public PlayerProgressService(
            PlayerProgressRepository progressRepository,
            ChamberService chamberService,
            ScoreService scoreService
    ) {
        this.progressRepository = progressRepository;
        this.chamberService = chamberService;
        this.scoreService = scoreService;
    }

    public PlayerProgressResponse getOrCreateProgress(String rawPlayerId) {
        PlayerProgressEntity entity = loadOrCreateEntity(normalizePlayerId(rawPlayerId));
        return toResponse(entity);
    }

    public PlayerProgressResponse saveProgress(String rawPlayerId, PlayerProgressUpdateRequest request) {
        String playerId = normalizePlayerId(rawPlayerId);
        PlayerProgressEntity entity = loadOrCreateEntity(playerId);
        int maxLevel = chamberService.getAllChambers().size();

        if (request != null) {
            if (request.playerName() != null && !request.playerName().isBlank()) {
                entity.setPlayerName(truncateName(request.playerName()));
            }
            if (request.currentLevelNumber() != null) {
                int clamped = Math.max(1, Math.min(maxLevel, request.currentLevelNumber()));
                entity.setCurrentLevelNumber(clamped);
            }
            if (request.unlockedLevels() != null) {
                for (Integer level : request.unlockedLevels()) {
                    if (level != null && level >= 1 && level <= maxLevel) {
                        entity.getUnlockedLevels().add(level);
                    }
                }
            }
            if (request.completedLevels() != null) {
                for (Integer level : request.completedLevels()) {
                    if (level != null && level >= 1 && level <= maxLevel) {
                        entity.getCompletedLevels().add(level);
                        entity.getUnlockedLevels().add(level);
                        if (level < maxLevel) {
                            entity.getUnlockedLevels().add(level + 1);
                        }
                    }
                }
            }
            if (request.achievements() != null) {
                for (String ach : request.achievements()) {
                    if (ach != null && !ach.isBlank()) {
                        entity.getAchievements().add(ach.trim());
                    }
                }
            }
        }

        recomputeProgressionDerivedFields(entity, maxLevel);
        entity.setUpdatedAt(Instant.now());
        return toResponse(progressRepository.save(entity));
    }

    public PlayerProgressResponse recordChamberCompletion(ChamberCompletionRequest request) {
        String playerId = normalizePlayerId(request.playerId());
        PlayerProgressEntity entity = loadOrCreateEntity(playerId);
        ChamberLevel chamber = chamberService.getChamberByNumber(request.chamberNumber());
        int maxLevel = chamberService.getAllChambers().size();

        if (request.playerName() != null && !request.playerName().isBlank()) {
            entity.setPlayerName(truncateName(request.playerName()));
        }

        int clampedRemaining = Math.min(request.timeRemainingSeconds(), chamber.waterCapacitySeconds());
        int computedScore = scoreService.calculateScore(chamber, clampedRemaining, request.movesUsed());

        entity.getCompletedLevels().add(chamber.number());
        entity.getUnlockedLevels().add(chamber.number());
        int nextLevel = Math.min(maxLevel, chamber.number() + 1);
        entity.getUnlockedLevels().add(nextLevel);
        entity.setCurrentLevelNumber(nextLevel);

        entity.getBestScoresByLevel().merge(chamber.number(), computedScore, Math::max);

        if (request.achievements() != null) {
            for (String ach : request.achievements()) {
                if (ach != null && !ach.isBlank()) {
                    entity.getAchievements().add(ach.trim());
                }
            }
        }

        recomputeProgressionDerivedFields(entity, maxLevel);
        entity.setUpdatedAt(Instant.now());
        return toResponse(progressRepository.save(entity));
    }

    public PlayerProgressResponse resetProgress(String rawPlayerId) {
        String playerId = normalizePlayerId(rawPlayerId);
        progressRepository.deleteById(playerId);
        return toResponse(loadOrCreateEntity(playerId));
    }

    private PlayerProgressEntity loadOrCreateEntity(String playerId) {
        return progressRepository.findById(playerId).orElseGet(() -> {
            PlayerProgressEntity created = new PlayerProgressEntity(playerId, DEFAULT_PLAYER_NAME);
            return progressRepository.save(created);
        });
    }

    private void recomputeProgressionDerivedFields(PlayerProgressEntity entity, int maxLevel) {
        entity.getUnlockedLevels().add(1);
        int highest = entity.getUnlockedLevels().stream()
                .filter(n -> n >= 1 && n <= maxLevel)
                .mapToInt(Integer::intValue)
                .max()
                .orElse(1);
        entity.setHighestUnlockedLevel(highest);
        int sumBest = entity.getBestScoresByLevel().values().stream().mapToInt(Integer::intValue).sum();
        entity.setTotalScore(sumBest);
    }

    private String normalizePlayerId(String raw) {
        if (raw == null || raw.isBlank()) {
            return DEFAULT_PLAYER_ID;
        }
        String sanitized = raw.trim().replaceAll("[^a-zA-Z0-9_-]", "");
        return sanitized.isEmpty() ? DEFAULT_PLAYER_ID : sanitized.substring(0, Math.min(60, sanitized.length()));
    }

    private String truncateName(String raw) {
        String trimmed = raw.trim();
        return trimmed.substring(0, Math.min(32, trimmed.length()));
    }

    private PlayerProgressResponse toResponse(PlayerProgressEntity entity) {
        List<Integer> unlocked = entity.getUnlockedLevels().stream().sorted().toList();
        List<Integer> completed = entity.getCompletedLevels().stream().sorted().toList();
        List<String> ach = entity.getAchievements().stream().sorted().toList();
        Map<Integer, Integer> bestScores = new LinkedHashMap<>();
        entity.getBestScoresByLevel().entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .forEach(e -> bestScores.put(e.getKey(), e.getValue()));
        return new PlayerProgressResponse(
                entity.getPlayerId(),
                entity.getPlayerName(),
                entity.getHighestUnlockedLevel(),
                entity.getCurrentLevelNumber(),
                entity.getTotalScore(),
                unlocked,
                completed,
                ach,
                bestScores,
                entity.getUpdatedAt()
        );
    }
}
