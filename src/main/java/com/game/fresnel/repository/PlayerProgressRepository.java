package com.game.fresnel.repository;

import com.game.fresnel.model.PlayerProgressEntity;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Spring Data JPA repository for H2 player progress snapshots.
 */
public interface PlayerProgressRepository extends JpaRepository<PlayerProgressEntity, String> {
}
