package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Signal;
import com.minilinkeddin.academique.repository.SignalRepository;
import com.minilinkeddin.academique.service.SignalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SignalServiceImpl implements SignalService {
    @Autowired
    private SignalRepository repository;

    @Override
    public List<Signal> findAll() { return repository.findAll(); }
    @Override
    public Signal findById(Long id) { return repository.findById(id).orElse(null); }
    @Override
    public Signal save(Signal entity) { return repository.save(entity); }
    @Override
    public Signal update(Long id, Signal entity) { 
        if(repository.existsById(id)) {
            // generic update
            return repository.save(entity);
        }
        return null; 
    }
    @Override
    public void delete(Long id) { repository.deleteById(id); }
}