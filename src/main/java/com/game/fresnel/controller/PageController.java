package com.game.fresnel.controller;

import com.game.fresnel.service.ChamberService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the HTML5 homepage and game shell for Fresnel Clepsydra.
 */
@Controller
public class PageController {

    private final ChamberService chamberService;

    public PageController(ChamberService chamberService) {
        this.chamberService = chamberService;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("gameTitle", "Fresnel Clepsydra");
        model.addAttribute("chamberCount", chamberService.getAllChambers().size());
        return "index";
    }
}
