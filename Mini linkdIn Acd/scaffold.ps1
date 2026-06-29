$entities = @("Profil", "Projet", "Publication", "Commentaire", "Cours", "Annonce", "OffreStage", "Signal")
$baseDir = "c:\Users\hp\OneDrive\Desktop\Mini linkdIn Acd\src\main\java\com\minilinkeddin\academique"
$serviceDir = "$baseDir\service"
$implDir = "$baseDir\service\impl"
$controllerDir = "$baseDir\controller"

New-Item -ItemType Directory -Force -Path $serviceDir
New-Item -ItemType Directory -Force -Path $implDir
New-Item -ItemType Directory -Force -Path $controllerDir

foreach ($entity in $entities) {
    # Service Interface
    $svc = @"
package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.$entity;
import java.util.List;

public interface ${entity}Service {
    List<$entity> findAll();
    $entity findById(Long id);
    $entity save($entity entity);
    $entity update(Long id, $entity entity);
    void delete(Long id);
}
"@
    [System.IO.File]::WriteAllText("$serviceDir\${entity}Service.java", $svc, [System.Text.Encoding]::UTF8)

    # Service Impl
    $impl = @"
package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.$entity;
import com.minilinkeddin.academique.repository.${entity}Repository;
import com.minilinkeddin.academique.service.${entity}Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ${entity}ServiceImpl implements ${entity}Service {
    @Autowired
    private ${entity}Repository repository;

    @Override
    public List<$entity> findAll() { return repository.findAll(); }
    @Override
    public $entity findById(Long id) { return repository.findById(id).orElse(null); }
    @Override
    public $entity save($entity entity) { return repository.save(entity); }
    @Override
    public $entity update(Long id, $entity entity) { 
        if(repository.existsById(id)) {
            // generic update
            return repository.save(entity);
        }
        return null; 
    }
    @Override
    public void delete(Long id) { repository.deleteById(id); }
}
"@
    [System.IO.File]::WriteAllText("$implDir\${entity}ServiceImpl.java", $impl, [System.Text.Encoding]::UTF8)

    # Controller
    $mapping = $entity.ToLower() + "s"
    if ($entity -eq "OffreStage") { $mapping = "offres-stage"; }
    elseif ($entity -eq "Profil") { $mapping = "profil"; }
    elseif ($entity -eq "Signal") { $mapping = "signaux"; }

    $ctrl = @"
package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.$entity;
import com.minilinkeddin.academique.service.${entity}Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/$mapping")
public class ${entity}Controller {
    @Autowired
    private ${entity}Service service;

    @GetMapping
    public List<$entity> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<$entity> getById(@PathVariable Long id) {
        $entity entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public $entity create(@RequestBody $entity entity) { return service.save(entity); }

    @PutMapping("/{id}")
    public ResponseEntity<$entity> update(@PathVariable Long id, @RequestBody $entity entity) {
        $entity updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}
"@
    [System.IO.File]::WriteAllText("$controllerDir\${entity}Controller.java", $ctrl, [System.Text.Encoding]::UTF8)
}

$adminCtrl = @"
package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Utilisateur;
import com.minilinkeddin.academique.entity.Signal;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import com.minilinkeddin.academique.repository.SignalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;
    
    @Autowired
    private SignalRepository signalRepository;

    @GetMapping("/utilisateurs")
    public List<Utilisateur> getAllUtilisateurs() { return utilisateurRepository.findAll(); }
    
    @DeleteMapping("/utilisateurs/{id}")
    public ResponseEntity<Void> deleteUtilisateur(@PathVariable Long id) {
        utilisateurRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/signaux")
    public List<Signal> getAllSignaux() { return signalRepository.findAll(); }
}
"@
[System.IO.File]::WriteAllText("$controllerDir\AdminController.java", $adminCtrl, [System.Text.Encoding]::UTF8)
