package com.connectsphere.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.connectsphere.dto.LoginRequest;
import com.connectsphere.dto.LoginResponse;
import com.connectsphere.dto.RegisterResponse;
import com.connectsphere.dto.UpdateProfileRequest;
import com.connectsphere.dto.UserProfileResponse;
import com.connectsphere.dto.UserSearchResponse;
import com.connectsphere.entity.User;
import com.connectsphere.service.UserService;




@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @GetMapping("/search")
public List<UserSearchResponse> searchUsers(
        @RequestParam String username) {

    return userService.searchUsers(username);
}
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public RegisterResponse registerUser(@RequestBody User user) {

        User savedUser = userService.registerUser(user);

        return new RegisterResponse(
            savedUser.getId(),
            savedUser.getUsername(),
            savedUser.getEmail(),
            "Registration successful!"
        );
    }
    @PostMapping("/login")
public LoginResponse loginUser(@RequestBody LoginRequest request) {

    User user = userService.loginUser(request);

    return new LoginResponse(
        user.getId(),
        user.getUsername(),
        user.getEmail(),
        "Login successful!"
    );
}
@GetMapping("/profile/{id}")
public UserProfileResponse getUserProfile(@PathVariable Long id) {
    return userService.getUserProfile(id);
}
@PutMapping("/profile/{id}")
public UserProfileResponse updateProfile(
        @PathVariable Long id,
        @RequestBody UpdateProfileRequest request) {

    User user = userService.updateProfile(id, request);

    return new UserProfileResponse(
            user.getId(),
            user.getUsername(),
            user.getEmail()
    );
}
}