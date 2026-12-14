package com.connectsphere.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.connectsphere.dto.LoginRequest;
import com.connectsphere.dto.UpdateProfileRequest;
import com.connectsphere.dto.UserProfileResponse;
import com.connectsphere.dto.UserSearchResponse;
import com.connectsphere.entity.User;
import com.connectsphere.repository.UserRepository;
@Service
public class UserService {
public List<UserSearchResponse> searchUsers(String username) {

    return userRepository.findByUsernameContainingIgnoreCase(username)
            .stream()
            .map(user -> new UserSearchResponse(
                    user.getId(),
                    user.getUsername(),
                    user.getEmail()
            ))
            .toList();
}
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                    PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

   public User registerUser(User user) {

    if (userRepository.existsByEmail(user.getEmail())) {
        throw new RuntimeException("Email already registered!");
    }

    if (user.getPasswordHash() == null ||
        user.getPasswordHash().isBlank()) {
        throw new RuntimeException("Password is required!");
    }

    String encodedPassword =
            passwordEncoder.encode(user.getPasswordHash());

    user.setPasswordHash(encodedPassword);

    return userRepository.save(user);
}
    public User loginUser(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                    new RuntimeException("Invalid email or password!")
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new RuntimeException("Invalid email or password!");
        }

        return user;
    }
    public UserProfileResponse getUserProfile(Long id) {

    User user = userRepository.findById(id)
            .orElseThrow(() ->
                new RuntimeException("User not found!")
            );

    return new UserProfileResponse(
        user.getId(),
        user.getUsername(),
        user.getEmail()
    );
}
public User updateProfile(Long id, UpdateProfileRequest request) {

    User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found!"));

    user.setUsername(request.getUsername());
    user.setEmail(request.getEmail());

    return userRepository.save(user);
}
}