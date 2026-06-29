package com.minilinkeddin.academique.security;

import com.minilinkeddin.academique.entity.Utilisateur;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

@Getter
@AllArgsConstructor
public class CustomUserDetails implements UserDetails {

    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private String motDePasse;
    private Collection<? extends GrantedAuthority> authorities;

    public static CustomUserDetails build(Utilisateur utilisateur) {
        String role = "ROLE_USER";
        if (utilisateur instanceof com.minilinkeddin.academique.entity.Administrateur) {
            role = "ROLE_ADMIN";
        } else if (utilisateur instanceof com.minilinkeddin.academique.entity.Enseignant) {
            role = "ROLE_ENSEIGNANT";
        } else if (utilisateur instanceof com.minilinkeddin.academique.entity.Etudiant) {
            role = "ROLE_ETUDIANT";
        }

        return new CustomUserDetails(
                utilisateur.getIdUtilisateur(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getMotDePasse(),
                Collections.singletonList(new SimpleGrantedAuthority(role))
        );
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }
    @Override
    public String getPassword() { return motDePasse; }
    @Override
    public String getUsername() { return email; }
    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled() { return true; }
}
