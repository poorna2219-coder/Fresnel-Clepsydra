package com.game.fresnel.repository;

import com.game.fresnel.model.ScoreEntryEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Spring Data JPA repository for chamber leaderboard records stored in H2.
 */
public interface ScoreJpaRepository extends JpaRepository<ScoreEntryEntity, String> {

    List<ScoreEntryEntity> findAllByOrderByScoreDescRecordedAtAsc(Pageable pageable);

    List<ScoreEntryEntity> findByChamberNumberOrderByScoreDescRecordedAtAsc(int chamberNumber, Pageable pageable);
}
