package com.game.fresnel.repository;

import com.game.fresnel.model.ChamberLevel;

import java.util.List;
import java.util.Optional;

/**
 * Repository contract for retrieving Fresnel Clepsydra puzzle chambers.
 */
public interface ChamberRepository {

    List<ChamberLevel> findAll();

    Optional<ChamberLevel> findByNumber(int number);
}
