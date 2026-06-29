package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Administrateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdminRepository extends JpaRepository<Administrateur, Long> {
}
