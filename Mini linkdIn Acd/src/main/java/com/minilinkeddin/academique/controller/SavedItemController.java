package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.SavedItem;
import com.minilinkeddin.academique.repository.SavedItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/saved")
public class SavedItemController {

    @Autowired
    private SavedItemRepository repository;

    @GetMapping("/{userId}")
    public List<SavedItem> getSavedItems(@PathVariable Long userId) {
        return repository.findByIdUtilisateur(userId);
    }

    @PostMapping("/toggle")
    @Transactional
    public ResponseEntity<?> toggleSavedItem(@RequestBody SavedItem item) {
        Optional<SavedItem> existing = repository.findByTypeAndIdItemAndIdUtilisateur(
                item.getType(), item.getIdItem(), item.getIdUtilisateur());

        if (existing.isPresent()) {
            repository.delete(existing.get());
            return ResponseEntity.ok("Unsaved");
        } else {
            repository.save(item);
            return ResponseEntity.ok("Saved");
        }
    }

    @GetMapping("/check")
    public ResponseEntity<Boolean> isSaved(
            @RequestParam SavedItem.SavedType type,
            @RequestParam Long idItem,
            @RequestParam Long userId) {
        boolean saved = repository.findByTypeAndIdItemAndIdUtilisateur(type, idItem, userId).isPresent();
        return ResponseEntity.ok(saved);
    }
}
