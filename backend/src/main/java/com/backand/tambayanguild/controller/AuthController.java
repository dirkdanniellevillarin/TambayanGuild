package com.backand.tambayanguild.controller;

import com.backand.tambayanguild.dto.AuthRequest;
import com.backand.tambayanguild.dto.AuthResponse;
import com.backand.tambayanguild.dto.LoginRequest;
import com.backand.tambayanguild.service.AuthService;
import org.springframework.http.HttpStatus;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final com.backand.tambayanguild.service.PasswordResetService passwordReset;

    public AuthController(AuthService auth,com.backand.tambayanguild.service.PasswordResetService passwordReset) {
        this.auth = auth;this.passwordReset=passwordReset;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@RequestBody AuthRequest request,HttpServletRequest httpRequest) {
        AuthResponse response=auth.register(request);httpRequest.getSession(true).setAttribute("userId",response.id());return response;
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request,HttpServletRequest httpRequest) {
        AuthResponse response=auth.login(request);httpRequest.getSession(true).setAttribute("userId",response.id());return response;
    }

    @PostMapping("/logout") @ResponseStatus(HttpStatus.NO_CONTENT) public void logout(HttpServletRequest request){HttpSession session=request.getSession(false);if(session!=null)session.invalidate();}

    @PostMapping("/password-reset/request")
    public java.util.Map<String,String> requestPasswordReset(@RequestBody PasswordResetRequest request) {
        passwordReset.requestReset(request.email());
        return java.util.Map.of("message","If an account exists for that email, a password reset link has been sent.");
    }

    @PostMapping("/password-reset/confirm")
    public java.util.Map<String,String> confirmPasswordReset(@RequestBody PasswordResetConfirm request) {
        passwordReset.resetPassword(request.token(),request.newPassword());
        return java.util.Map.of("message","Password updated. You can now log in with your new password.");
    }

    public record PasswordResetRequest(String email) {}
    public record PasswordResetConfirm(String token,String newPassword) {}
}
