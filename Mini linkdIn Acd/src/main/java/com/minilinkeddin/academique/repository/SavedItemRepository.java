package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.SavedItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedItemRepository extends JpaRepository<SavedItem, Long> {
    List<SavedItem> findByIdUtilisateur(Long idUtilisateur);

    Optional<SavedItem> findByTypeAndIdItemAndIdUtilisateur(SavedItem.SavedType type, Long idItem, Long idUtilisateur);

    void deleteByTypeAndIdItemAndIdUtilisateur(SavedItem.SavedType type, Long idItem, Long idUtilisateur);

    @org.springframework.transaction.annotation.Transactional
    void deleteByTypeAndIdItem(SavedItem.SavedType type, Long idItem);
}
