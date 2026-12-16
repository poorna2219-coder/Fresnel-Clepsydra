package com.game.fresnel.service;

import com.game.fresnel.model.ChamberLevel;
import com.game.fresnel.model.ScoreEntry;
import com.game.fresnel.model.ScoreSubmissionRequest;
import com.game.fresnel.repository.ScoreRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Computes chamber completion scores and manages the leaderboard.
 */
@Service
public class ScoreService {

    private static final int BASE_COMPLETION_SCORE = 1000;
    private static final int TIME_BONUS_PER_SECOND = 10;
    private static final int PAR_EFFICIENCY_BONUS = 250;
    private static final int MOVE_PENALTY = 35;
    private static final int DEFAULT_LEADERBOARD_LIMIT = 15;

    private final ScoreRepository scoreRepository;
    private final ChamberService chamberService;

    public ScoreService(ScoreRepository scoreRepository, ChamberService chamberService) {
        this.scoreRepository = scoreRepository;
        this.chamberService = chamberService;
    }

    public List<ScoreEntry> getLeaderboard(Integer chamberNumber) {
        return scoreRepository.findTopScores(chamberNumber, DEFAULT_LEADERBOARD_LIMIT);
    }

    public ScoreEntry recordScore(ScoreSubmissionRequest request) {
        ChamberLevel chamber = chamberService.getChamberByNumber(request.chamberNumber());
        int clampedRemainingTime = Math.min(request.timeRemainingSeconds(), chamber.waterCapacitySeconds());
        int computedScore = calculateScore(chamber, clampedRemainingTime, request.movesUsed());

        ScoreEntry entry = new ScoreEntry(
                UUID.randomUUID().toString(),
                request.playerName().trim(),
                chamber.number(),
                computedScore,
                clampedRemainingTime,
                request.movesUsed(),
                Instant.now()
        );
        return scoreRepository.save(entry);
    }

    public int calculateScore(ChamberLevel chamber, int remainingSeconds, int movesUsed) {
        int chamberDifficultyBonus = chamber.number() * 150;
        int timeBonus = remainingSeconds * TIME_BONUS_PER_SECOND;
        int extraMoves = Math.max(0, movesUsed - chamber.parMoves());
        int efficiencyScore = Math.max(0, PAR_EFFICIENCY_BONUS - extraMoves * MOVE_PENALTY);
        return BASE_COMPLETION_SCORE + chamberDifficultyBonus + timeBonus + efficiencyScore;
    }
}
