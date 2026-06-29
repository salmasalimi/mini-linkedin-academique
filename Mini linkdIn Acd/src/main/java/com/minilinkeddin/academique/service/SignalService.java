package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Signal;
import java.util.List;

public interface SignalService {
    List<Signal> findAll();
    Signal findById(Long id);
    Signal save(Signal entity);
    Signal update(Long id, Signal entity);
    void delete(Long id);
}