package com.cademeudinheiro.security;

import com.cademeudinheiro.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {

    public Integer getId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof Integer usuarioId)) {
            throw new BusinessException("Usuário não autenticado.", HttpStatus.UNAUTHORIZED);
        }
        return usuarioId;
    }
}
