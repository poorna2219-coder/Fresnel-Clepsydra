package com.game.fresnel.repository;

import com.game.fresnel.model.ScoreEntry;

import java.util.List;

/**
 * Repository contract for storing and querying player leaderboard scores.
 */
public interface ScoreRepository {

    ScoreEntry save(ScoreEntry entry);

    List<ScoreEntry> findTopScores(Integer chamberNumber, int limit);
}
