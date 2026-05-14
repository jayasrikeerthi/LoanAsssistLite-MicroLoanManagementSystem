
package com.example.demo.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Role;
import com.example.demo.service.UserService;

@RestController
@RequestMapping("loanAssistLite/users")
public class UserController {

    @Autowired
    private UserService userService;

    // ✅ CREATE NEW USER
    @PostMapping("/add")
    @AuditableAction(action = "USER_CREATED", resource = "USER")
    public ResponseEntity<Map<String, Object>> createUser(
            @RequestBody UserDTO dto) {

        UserDTO created = userService.insertNewUser(dto);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "User created successfully");
        response.put("data", created);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // ✅ FETCH ALL USERS
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllUsers() {

        List<UserDTO> list = userService.fetchAllUsers();

        Map<String, Object> response = new HashMap<>();
        response.put("message", "All Users were fetched successfully");
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    // ✅ FETCH USER BY ID
    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUserById(
            @PathVariable Long userId) {

        UserDTO dto = userService.fetchByUserId(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "User with id"+ userId +" fetched successfully");
        response.put("data", dto);

        return ResponseEntity.ok(response);
    }

    // ✅ DELETE USER BY ID
    @DeleteMapping("/delete/{userId}")
    @AuditableAction(action = "USER_DELETED", resource = "USER")
    public ResponseEntity<Map<String, Object>> deleteUserById(
            @PathVariable Long userId) {

        String result = userService.deleteByUserId(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "User with userId"+ userId +"deleted successfully");
        response.put("data", result);

        return ResponseEntity.ok(response);
    }

    // ✅ UPDATE USER
    @PutMapping("/update/{userId}")
    @AuditableAction(action = "USER_UPDATED", resource = "USER")
    public ResponseEntity<Map<String, Object>> updateUser(
            @PathVariable Long userId,
            @RequestBody UserDTO dto) {

        UserDTO updated = userService.updateUser(userId, dto);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "User with userId"+ userId + "updated successfully");
        response.put("data", updated);

        return ResponseEntity.ok(response);
    }

    // ✅ FIND USERS BY STATUS
    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> findByStatus(
            @PathVariable String status) {

        List<UserDTO> users = userService.findByStatus(status);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Users fetched by the status"+ status +" successfully");
        response.put("data", users);

        return ResponseEntity.ok(response);
    }

    // ✅ UPDATE ONLY STATUS
    @PutMapping("/{userId}/status")
    @AuditableAction(action = "USER_STATUS_CHANGED", resource = "USER")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable Long userId,
            @RequestParam String status) {

        UserDTO updated = userService.updateUserStatus(userId, status);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "User with id"+ userId +" status updated successfully");
        response.put("data", updated);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<Map<String, Object>> findByRole(
            @PathVariable Role role) {

        List<UserDTO> users = userService.findByRole(role);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Users fetched by role " + role + " successfully");
        response.put("data", users);

        return ResponseEntity.ok(response);
    }
}
