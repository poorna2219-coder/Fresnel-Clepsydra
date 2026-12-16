package com.game.fresnel.controller;

import com.game.fresnel.model.ChamberCompletionRequest;
import com.game.fresnel.model.ChamberLevel;
import com.game.fresnel.model.PlayerProgressResponse;
import com.game.fresnel.model.PlayerProgressUpdateRequest;
import com.game.fresnel.model.ScoreEntry;
import com.game.fresnel.model.ScoreSubmissionRequest;
import com.game.fresnel.service.ChamberService;
import com.game.fresnel.service.PlayerProgressService;
import com.game.fresnel.service.ScoreService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * JSON REST endpoints for chambers, H2 leaderboard scores, and persistent player progression.
 */
@RestController
@RequestMapping("/api")
public class GameApiController {

    private final ChamberService chamberService;
    private final ScoreService scoreService;
    private final PlayerProgressService playerProgressService;

    public GameApiController(
            ChamberService chamberService,
            ScoreService scoreService,
            PlayerProgressService playerProgressService
    ) {
        this.chamberService = chamberService;
        this.scoreService = scoreService;
        this.playerProgressService = playerProgressService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "application", "Fresnel Clepsydra",
                "chambers", chamberService.getAllChambers().size()
        );
    }

    @GetMapping("/chambers")
    public List<ChamberLevel> listChambers() {
        return chamberService.getAllChambers();
    }

    @GetMapping("/chambers/{number}")
    public ChamberLevel getChamber(@PathVariable int number) {
        return chamberService.getChamberByNumber(number);
    }

    @GetMapping("/scores")
    public List<ScoreEntry> listScores(@RequestParam(required = false) Integer chamber) {
        return scoreService.getLeaderboard(chamber);
    }

    @PostMapping("/scores")
    @ResponseStatus(HttpStatus.CREATED)
    public ScoreEntry submitScore(@Valid @RequestBody ScoreSubmissionRequest request) {
        return scoreService.recordScore(request);
    }

    @GetMapping("/progress")
    public PlayerProgressResponse getProgress(
            @RequestParam(required = false, defaultValue = PlayerProgressService.DEFAULT_PLAYER_ID) String playerId
    ) {
        return playerProgressService.getOrCreateProgress(playerId);
    }

    @PutMapping("/progress")
    public PlayerProgressResponse saveProgress(
            @RequestParam(required = false, defaultValue = PlayerProgressService.DEFAULT_PLAYER_ID) String playerId,
            @RequestBody(required = false) PlayerProgressUpdateRequest request
    ) {
        return playerProgressService.saveProgress(playerId, request);
    }

    @PostMapping("/progress/complete")
    public PlayerProgressResponse completeChamber(@Valid @RequestBody ChamberCompletionRequest request) {
        return playerProgressService.recordChamberCompletion(request);
    }

    @DeleteMapping("/progress")
    public PlayerProgressResponse resetProgress(
            @RequestParam(required = false, defaultValue = PlayerProgressService.DEFAULT_PLAYER_ID) String playerId
    ) {
        return playerProgressService.resetProgress(playerId);
    }
}
