package com.game.fresnel.repository;

import com.game.fresnel.model.ScoreEntry;
import com.game.fresnel.model.ScoreEntryEntity;
import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.Primary;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Primary H2-backed leaderboard repository persisting player chamber scores across restarts.
 */
@Repository
@Primary
public class H2ScoreRepository implements ScoreRepository {

    private final ScoreJpaRepository scoreJpaRepository;

    public H2ScoreRepository(ScoreJpaRepository scoreJpaRepository) {
        this.scoreJpaRepository = scoreJpaRepository;
    }

    @PostConstruct
    void seedInitialRecordsIfEmpty() {
        if (scoreJpaRepository.count() > 0) {
            return;
        }
        Instant base = Instant.parse("2026-12-01T10:00:00Z");
        scoreJpaRepository.saveAll(List.of(
                ScoreEntryEntity.fromRecord(new ScoreEntry(UUID.randomUUID().toString(), "Archimedes", 1, 1840, 84, 1, base)),
                ScoreEntryEntity.fromRecord(new ScoreEntry(UUID.randomUUID().toString(), "Hypatia", 2, 1980, 92, 2, base.plusSeconds(120))),
                ScoreEntryEntity.fromRecord(new ScoreEntry(UUID.randomUUID().toString(), "Augustin", 3, 2120, 98, 4, base.plusSeconds(240)))
        ));
    }

    @Override
    public ScoreEntry save(ScoreEntry entry) {
        return scoreJpaRepository.save(ScoreEntryEntity.fromRecord(entry)).toRecord();
    }

    @Override
    public List<ScoreEntry> findTopScores(Integer chamberNumber, int limit) {
        PageRequest page = PageRequest.of(0, Math.max(1, limit));
        List<ScoreEntryEntity> rows = chamberNumber == null
                ? scoreJpaRepository.findAllByOrderByScoreDescRecordedAtAsc(page)
                : scoreJpaRepository.findByChamberNumberOrderByScoreDescRecordedAtAsc(chamberNumber, page);
        return rows.stream().map(ScoreEntryEntity::toRecord).toList();
    }
}
