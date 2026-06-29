package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.dto.AuthRequest;
import com.minilinkeddin.academique.dto.AuthResponse;
import com.minilinkeddin.academique.dto.RegisterRequest;

public interface AuthService {
    AuthResponse login(AuthRequest request);
    String register(RegisterRequest request);
}
