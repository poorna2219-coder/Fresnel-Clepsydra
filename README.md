# Fresnel Clepsydra

A complete 15-level browser-based horological optics and hydro-gate puzzle adventure built with **Java 21**, **Spring Boot 3.4**, **Spring Data JPA**, **H2 Database**, **Maven**, **HTML5 Canvas**, **CSS3**, and modular **ES6 JavaScript**.

## Overview

In **Fresnel Clepsydra**, you serve as Keeper of an ancient coastal lighthouse chronometer powered by light refraction and water siphons. Across **15 uniquely themed chambers**, you rotate prisms and mirrors, reposition lenses and platforms, tune thermal/pressure manifolds, invert gravity fields, and route color-matched light beams while balancing interconnected water vessels within timed sluice gate windows.

All leaderboard scores, unlocked chambers, completed chambers, best chamber scores, and achievements persist in an embedded **H2 SQL database** and automatically restore across browser refreshes and server restarts.

## Features

- **15 Distinct Chambers**:
  1. **Lighthouse Awakening** – Peaceful coastal tutorial with two-vessel siphon matching
  2. **Sea Fog Challenge** – Multi-vessel siphons and drifting sea fog refraction bands
  3. **Prism Chamber** – Multi-color rotating prisms and dual optical + water gates
  4. **Sunken Observatory** – Limited underwater visibility, floating platforms, bubble obstacles, and hydrostatic PSI gates
  5. **Thunder Coast** – Animated lightning, temporary electrical failures, timed circuit switches, and hazard zones
  6. **Frozen Beacon** – Frozen pipes, ice-blocked siphons, thermal regulator, and amber-melted ice blocks
  7. **Forgotten Lighthouse** – Vine-covered optics, secret passages, hidden vaults, and bonus exploration relics
  8. **Clockwork Tower** – Steampunk rotating meshed gears, mechanical clutches, moving lifts, and clock-phase gates
  9. **Floating Beacon** – Gravity inversion (`↓` ↔ `↑`), anti-siphons, floating islands, and moving prisms
  10. **Phantom Tides** – Supernatural fog, illusion mirages, disappearing platforms, and light-revealed optics
  11. **Inferno Lighthouse** – Glowing lava scenery, overheating vessels, cooling valves, and steam-pressure regulation
  12. **Cosmic Refraction** – Spiral galaxies, moving celestial prisms, gravitational beam distortion lenses, and rotating cosmic receivers
  13. **Abyssal Labyrinth** – Expanded `11x7` underwater maze, deeper visibility mask, hidden bulkhead siphons, and East Labyrinth exit
  14. **Eternal Storm** – Enormous storm lighthouse uniting clockwork gears, sea fog, electrical breakers, and 6 storm siphons
  15. **The Final Beacon** – Central Sovereign Tri-Beacon core, multi-stage puzzle finale, Grand Ignition lighthouse animation, and Victory Screen
- **H2 Database Persistence**: Stores leaderboard entries (`chamber_scores`), unlocked levels, completed levels, best scores, and achievements (`player_progress` & normalized collection tables).
- **Responsive Desktop & Mobile Controls**: Mouse click/drag, Arrow navigation, `Space`/`E` activate, `Q` rotate CCW, `Tab` cycle optics, `R` restart, `Esc` pause, plus mobile touch action bar and audio volume/mute settings.

## Project Structure

```text
fresnel-clepsydra/
  src/
    main/
      java/com/game/fresnel/
        FresnelClepsydraApplication.java
        controller/
          PageController.java
          GameApiController.java
        model/
          ChamberCompletionRequest.java
          ChamberLevel.java
          ClepsydraWaterConfig.java
          ElementType.java
          OpticalElement.java
          PlayerProgressEntity.java
          PlayerProgressResponse.java
          PlayerProgressUpdateRequest.java
          ScoreEntry.java
          ScoreEntryEntity.java
          ScoreSubmissionRequest.java
          SiphonConfig.java
          VesselConfig.java
        repository/
          ChamberRepository.java
          H2ScoreRepository.java
          InMemoryChamberRepository.java
          InMemoryScoreRepository.java
          PlayerProgressRepository.java
          ScoreJpaRepository.java
          ScoreRepository.java
        service/
          ChamberService.java
          PlayerProgressService.java
          ScoreService.java
      resources/
        static/
          audio/
          css/styles.css
          images/clepsydra-emblem.svg
          js/
            api.js
            audio.js
            backdrop.js
            main.js
            router.js
            engine/
              AchievementManager.js
              ClepsydraWaterSystem.js
              GameEngine.js
              GameObject.js
              GateSystem.js
              InputManager.js
              LevelManager.js
              PhysicsEngine.js
              Renderer.js
              SceneManager.js
            environment/
              AtmosphereLayer.js
              CoastalRocksLayer.js
              EnvironmentThemes.js
              LighthouseEnvironment.js
              LighthouseStructure.js
              OceanWaterLayer.js
              SkyAndCloudsLayer.js
        templates/index.html
        application.properties
    test/
      java/com/game/fresnel/FresnelClepsydraApplicationTests.java
  pom.xml
  README.md
  .gitignore
```

## Prerequisites

- **Java 21** (JDK 21)
- **Apache Maven 3.9+**

## Setup & Running Locally

1. Clone the repository and open a terminal in the project root:
   ```bash
   git clone <your-repo-url>
   cd Fresnel-Clepsydra
   ```
2. Build and run all unit & integration tests:
   ```bash
   mvn clean test
   ```
3. Start the Spring Boot server:
   ```bash
   mvn spring-boot:run
   ```
4. Open the game in your browser:
   ```text
   http://localhost:8080
   ```
   Optional H2 Database Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/fresnel-clepsydra`, User: `sa`, blank password).

## Building a Standalone Release JAR

```bash
mvn clean package
java -jar target/fresnel-clepsydra-1.0.0.jar
```

## REST API Endpoints

- `GET /` – Main HTML5 game application
- `GET /api/health` – Service status and chamber count
- `GET /api/chambers` – All 15 chamber optical and hydro configurations
- `GET /api/chambers/{number}` – Specific chamber configuration (`1..15`)
- `GET /api/scores` – Top leaderboard scores (optional `?chamber=N`)
- `POST /api/scores` – Submit and persist a chamber completion score to H2
- `GET /api/progress?playerId={id}` – Fetch/restore saved player progress (unlocked levels, completed levels, achievements, best scores)
- `PUT /api/progress?playerId={id}` – Sync player name, unlocked/completed levels, or achievements
- `POST /api/progress/complete` – Record chamber completion, unlock next chamber, update best score & achievements
- `DELETE /api/progress?playerId={id}` – Reset a player's saved progression
