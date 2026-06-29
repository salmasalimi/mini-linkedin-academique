package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.dto.FeedItem;
import com.minilinkeddin.academique.entity.Annonce;
import com.minilinkeddin.academique.entity.Cours;
import com.minilinkeddin.academique.entity.OffreStage;
import com.minilinkeddin.academique.entity.Publication;
import com.minilinkeddin.academique.repository.AnnonceRepository;
import com.minilinkeddin.academique.repository.CoursRepository;
import com.minilinkeddin.academique.repository.OffreStageRepository;
import com.minilinkeddin.academique.repository.PublicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/feed")
public class FeedController {

    @Autowired
    private AnnonceRepository annonceRepository;

    @Autowired
    private PublicationRepository publicationRepository;

    @Autowired
    private CoursRepository coursRepository;

    @Autowired
    private OffreStageRepository offreStageRepository;

    @GetMapping
    public List<FeedItem> getFeed(@org.springframework.web.bind.annotation.RequestParam(defaultValue = "50") int limit) {

        List<FeedItem> feed = new ArrayList<>();

        // Utiliser Pageable pour limiter les résultats
        org.springframework.data.domain.Pageable pageable =
            org.springframework.data.domain.PageRequest.of(0, limit,
                org.springframework.data.domain.Sort.by(
                    org.springframework.data.domain.Sort.Direction.DESC, "datePublication"));

        org.springframework.data.domain.Pageable stagePageable =
            org.springframework.data.domain.PageRequest.of(0, limit,
                org.springframework.data.domain.Sort.by(
                    org.springframework.data.domain.Sort.Direction.DESC, "datePublication"));

        for (Annonce a : annonceRepository.findAll(pageable)) {
            feed.add(new FeedItem("ANNONCE", a, null, null, null));
        }

        for (Publication p : publicationRepository.findAll(pageable)) {
            if (p.getGroupe() == null) {
                feed.add(new FeedItem("PUBLICATION", null, p, null, null));
            }
        }

        for (Cours c : coursRepository.findAll(pageable)) {
            feed.add(new FeedItem("COURS", null, null, c, null));
        }

        for (OffreStage o : offreStageRepository.findAll(stagePageable)) {
            feed.add(new FeedItem("OFFRE_STAGE", null, null, null, o));
        }

        feed.sort((a, b) -> {
            LocalDateTime d1 = getDateTime(a);
            LocalDateTime d2 = getDateTime(b);
            if (d1 == null && d2 == null) return 0;
            if (d1 == null) return 1;
            if (d2 == null) return -1;
            return d2.compareTo(d1);
        });

        // Limiter le résultat final
        return feed.size() > limit ? feed.subList(0, limit) : feed;
    }

    private LocalDateTime getDateTime(FeedItem item) {
        if (item.getAnnonce() != null && item.getAnnonce().getDatePublication() != null)
            return item.getAnnonce().getDatePublication();
        if (item.getPublication() != null && item.getPublication().getDatePublication() != null)
            return item.getPublication().getDatePublication();
        if (item.getCours() != null && item.getCours().getDatePublication() != null)
            return item.getCours().getDatePublication();
        if (item.getOffreStage() != null && item.getOffreStage().getDatePublication() != null)
            return item.getOffreStage().getDatePublication();
        return null;
    }
}