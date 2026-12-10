package com.backand.tambayanguild.service;

import com.backand.tambayanguild.entity.PasswordResetTokenEntity;
import com.backand.tambayanguild.repository.PasswordResetTokenRepository;
import com.backand.tambayanguild.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class PasswordResetService {
    private static final int TOKEN_LIFETIME_MINUTES = 30;
    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final JavaMailSender mailSender;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.mail.from}") private String fromAddress;
    @Value("${app.public-url}") private String publicUrl;
    @Value("${app.mail.enabled:false}") private boolean mailEnabled;

    public PasswordResetService(UserRepository users, PasswordResetTokenRepository tokens, JavaMailSender mailSender) {
        this.users = users;
        this.tokens = tokens;
        this.mailSender = mailSender;
    }

    @Transactional
    public void requestReset(String email) {
        if (!mailEnabled) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Password reset email is not configured yet.");
        }
        if (email == null || email.isBlank() || !email.trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid email address.");
        }

        var user = users.findByEmailIgnoreCase(email.trim()).orElse(null);
        if (user == null) return;

        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
        tokens.deleteByUser_Id(user.getId());
        tokens.save(new PasswordResetTokenEntity(
                user,
                hash(rawToken),
                LocalDateTime.now().plusMinutes(TOKEN_LIFETIME_MINUTES)));

        String resetLink = publicUrl.replaceAll("/+$", "") + "/?resetToken=" + rawToken;
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(user.getEmail());
        message.setSubject("Reset your Tambayan Guild password");
        message.setText("We received a request to reset your Tambayan Guild password.\n\n"
                + "Use this secure link within 30 minutes to choose a new password:\n"
                + resetLink + "\n\nIf you did not request this, you can ignore this email.");
        mailSender.send(message);
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        if (newPassword == null || newPassword.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters.");
        }
        if (rawToken == null || rawToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired.");
        }

        var token = tokens.findByTokenHash(hash(rawToken))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired."));
        if (!token.getExpiresAt().isAfter(LocalDateTime.now())) {
            tokens.delete(token);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired.");
        }

        var user = token.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        users.save(user);
        tokens.deleteByUser_Id(user.getId());
    }

    private String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (java.security.NoSuchAlgorithmException impossible) {
            throw new IllegalStateException("SHA-256 is unavailable", impossible);
        }
    }
}
