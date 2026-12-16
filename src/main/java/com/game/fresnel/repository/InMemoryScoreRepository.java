package com.game.fresnel.repository;

import com.game.fresnel.model.ScoreEntry;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Thread-safe in-memory leaderboard store pre-seeded with initial horologist records.
 */
@Repository
public class InMemoryScoreRepository implements ScoreRepository {

    private final List<ScoreEntry> entries = new CopyOnWriteArrayList<>();

    public InMemoryScoreRepository() {
        Instant base = Instant.parse("2026-12-01T10:00:00Z");
        entries.add(new ScoreEntry(UUID.randomUUID().toString(), "Archimedes", 1, 1840, 84, 1, base));
        entries.add(new ScoreEntry(UUID.randomUUID().toString(), "Hypatia", 2, 1980, 92, 2, base.plusSeconds(120)));
        entries.add(new ScoreEntry(UUID.randomUUID().toString(), "Augustin", 3, 2120, 98, 4, base.plusSeconds(240)));
    }

    @Override
    public ScoreEntry save(ScoreEntry entry) {
        entries.add(entry);
        return entry;
    }

    @Override
    public List<ScoreEntry> findTopScores(Integer chamberNumber, int limit) {
        return entries.stream()
                .filter(entry -> chamberNumber == null || entry.chamberNumber() == chamberNumber)
                .sorted(Comparator.comparingInt(ScoreEntry::score).reversed()
                        .thenComparing(ScoreEntry::recordedAt))
                .limit(limit)
                .toList();
    }
}
