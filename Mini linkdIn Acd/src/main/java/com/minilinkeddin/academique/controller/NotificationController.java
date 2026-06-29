package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Notification;
import com.minilinkeddin.academique.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.getNotificationsForUser(userId));
    }

    @PostMapping("/creer")
    public ResponseEntity<Notification> creerNotification(
            @RequestParam Long destinataireId,
            @RequestParam(required = false) Long acteurId,
            @RequestParam String contenu,
            @RequestParam String type,
            @RequestParam(required = false) Long referenceId,
            @RequestParam(required = false) Long postId,
            @RequestParam(required = false) Long groupId) {
        return ResponseEntity
                .ok(notificationService.creerNotification(destinataireId, acteurId, contenu, type, referenceId, postId,
                        groupId));
    }

    @PutMapping("/{notifId}/read")
    public ResponseEntity<Void> marquerLue(@PathVariable Long notifId) {
        notificationService.marquerCommeLue(notifId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{notifId}/traiter")
    public ResponseEntity<Void> marquerTraitee(@PathVariable Long notifId) {
        notificationService.marquerCommeTraitee(notifId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity<Void> marquerToutLu(@PathVariable Long userId) {
        notificationService.marquerToutCommeLu(userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Void> supprimerNotifications(@PathVariable Long userId) {
        notificationService.supprimerToutesNotifications(userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{notifId}/user/{userId}")
    public ResponseEntity<Void> supprimerNotification(@PathVariable Long notifId, @PathVariable Long userId) {
        notificationService.supprimerNotification(notifId, userId);
        return ResponseEntity.ok().build();
    }
}
