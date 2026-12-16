package com.game.fresnel.service;

import com.game.fresnel.model.ChamberLevel;
import com.game.fresnel.repository.ChamberRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Application service for querying optical puzzle chambers.
 */
@Service
public class ChamberService {

    private final ChamberRepository chamberRepository;

    public ChamberService(ChamberRepository chamberRepository) {
        this.chamberRepository = chamberRepository;
    }

    public List<ChamberLevel> getAllChambers() {
        return chamberRepository.findAll();
    }

    public ChamberLevel getChamberByNumber(int number) {
        return chamberRepository.findByNumber(number)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Chamber " + number + " was not found"
                ));
    }
}
