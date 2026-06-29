package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Certification;
import com.minilinkeddin.academique.entity.Etudiant;
import com.minilinkeddin.academique.repository.CertificationRepository;
import com.minilinkeddin.academique.repository.EtudiantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/etudiants")
public class CertificationController {

    @Autowired
    private CertificationRepository certificationRepository;

    @Autowired
    private EtudiantRepository etudiantRepository;

    @GetMapping("/{id}/certifications")
    public ResponseEntity<List<Certification>> listerMesCertifications(@PathVariable Long id) {
        return ResponseEntity.ok(certificationRepository.findByEtudiant_IdUtilisateur(id));
    }

    @PostMapping("/{id}/certifications")
    public ResponseEntity<Certification> ajouterCertification(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Etudiant etudiant = etudiantRepository.findById(id).orElseThrow();
        Certification c = new Certification();
        c.setTitre((String) body.getOrDefault("titre", ""));
        c.setOrganisme((String) body.getOrDefault("organisme", ""));
        c.setAnneeObtention(
                body.get("anneeObtention") != null ? Integer.parseInt(body.get("anneeObtention").toString()) : null);
        c.setLienCredential((String) body.getOrDefault("lienCredential", ""));
        c.setEtudiant(etudiant);
        return ResponseEntity.status(HttpStatus.CREATED).body(certificationRepository.save(c));
    }

    @PutMapping("/{id}/certifications/{idCert}")
    public ResponseEntity<Certification> modifierCertification(
            @PathVariable Long id,
            @PathVariable Long idCert,
            @RequestBody Map<String, Object> body) {
        Certification c = certificationRepository.findById(idCert).orElseThrow();
        c.setTitre((String) body.getOrDefault("titre", c.getTitre()));
        c.setOrganisme((String) body.getOrDefault("organisme", c.getOrganisme()));
        if (body.get("anneeObtention") != null)
            c.setAnneeObtention(Integer.parseInt(body.get("anneeObtention").toString()));
        c.setLienCredential((String) body.getOrDefault("lienCredential", c.getLienCredential()));
        return ResponseEntity.ok(certificationRepository.save(c));
    }

    @DeleteMapping("/{id}/certifications/{idCert}")
    public ResponseEntity<Void> supprimerCertification(@PathVariable Long id, @PathVariable Long idCert) {
        certificationRepository.deleteById(idCert);
        return ResponseEntity.ok().build();
    }
}
