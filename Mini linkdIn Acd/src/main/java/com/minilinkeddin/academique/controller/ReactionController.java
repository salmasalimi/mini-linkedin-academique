package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.dto.ReactionRequest;
import com.minilinkeddin.academique.service.ReactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reactions")
public class ReactionController {

    @Autowired
    private ReactionService service;

    @PostMapping
    public void toggle(@RequestBody ReactionRequest req) {
        service.toggleReaction(req.getAnnonceId(), req.getUserId(), req.getType());
    }

    @GetMapping("/count/{id}")
    public Long count(@PathVariable Long id) {
        return service.countByAnnonce(id);
    }
}