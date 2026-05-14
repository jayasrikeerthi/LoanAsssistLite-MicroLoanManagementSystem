package com.example.demo.repositoryTest;

import static org.assertj.core.api.Assertions.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;

@DataJpaTest //  Boots up only JPA-related components (repositories, entity manager, etc.) with an in-memory database (usually H2).
class UserRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private UserRepository userRepository;

    private User alice;
    private User bob;

    // Creates two users (Alice and Bob) before each test.
    // Persists them into the test DB so every test starts with consistent data.
    @BeforeEach 
    void setUp() {
        alice = new User();
        alice.setName("Alice");
        alice.setRole(Role.LoanOfficer);
        alice.setEmail("alice@bank.com");
        alice.setPhone("1111111111");
        alice.setStatus("Active");
        alice.setPassword("pass1");

        bob = new User();
        bob.setName("Bob");
        bob.setRole(Role.Auditor);
        bob.setEmail("bob@bank.com");
        bob.setPhone("2222222222");
        bob.setStatus("Inactive");
        bob.setPassword("pass2");

        entityManager.persist(alice);
        entityManager.persist(bob);
        entityManager.flush();
    }

    // ─── findByEmail ──────────────────────────────────────────────────────────
    
    // 1.  Finds Alice by email.
    @Test
    void findByEmail_existingEmail_returnsUser() {
        User found = userRepository.findByEmail("alice@bank.com");
        assertThat(found).isNotNull();
        assertThat(found.getName()).isEqualTo("Alice");
    }
    
    // 2. Returns null for unknown email.
    @Test
    void findByEmail_nonExistingEmail_returnsNull() {
        User found = userRepository.findByEmail("unknown@bank.com");
        assertThat(found).isNull();
    }
    
    // 3.  Finds Bob and checks role.
    @Test
    void findByEmail_correctEmail_matchesExactly() {
        User found = userRepository.findByEmail("bob@bank.com");
        assertThat(found.getRole()).isEqualTo(Role.Auditor);
    }

    // ─── findByRole ───────────────────────────────────────────────────────────

    // 1. Finds Alice (LoanOfficer).
    @Test
    void findByRole_returnsUsersWithRole() {
        List<User> found = userRepository.findByRole(Role.LoanOfficer);
        assertThat(found).hasSize(1);
        assertThat(found.get(0).getEmail()).isEqualTo("alice@bank.com");
    }
    
    // 2.  No Admins → empty list.
    @Test
    void findByRole_noUsersWithRole_returnsEmpty() {
        List<User> found = userRepository.findByRole(Role.Admin);
        assertThat(found).isEmpty();
    }

    // 3. Adds Charlie as LoanOfficer → list size becomes 2.
    @Test
    void findByRole_multipleUsersWithSameRole() {
        User charlie = new User();
        charlie.setName("Charlie");
        charlie.setRole(Role.LoanOfficer);
        charlie.setEmail("charlie@bank.com");
        charlie.setPhone("3333333333");
        charlie.setStatus("Active");
        charlie.setPassword("pass3");
        entityManager.persist(charlie);
        entityManager.flush();

        List<User> found = userRepository.findByRole(Role.LoanOfficer);
        assertThat(found).hasSize(2);
    }

    // ─── findByStatus ─────────────────────────────────────────────────────────
    
    // 1. Finds Alice.
    @Test
    void findByStatus_returnsActiveUsers() {
        List<User> found = userRepository.findByStatus("Active");
        assertThat(found).hasSize(1);
        assertThat(found.get(0).getName()).isEqualTo("Alice");
    }
    
    // 2. Finds Bob.
    @Test
    void findByStatus_returnsInactiveUsers() {
        List<User> found = userRepository.findByStatus("Inactive");
        assertThat(found).hasSize(1);
        assertThat(found.get(0).getName()).isEqualTo("Bob");
    }

    //  No “Suspended” users → empty list.
    @Test
    void findByStatus_noMatch_returnsEmpty() {
        List<User> found = userRepository.findByStatus("Suspended");
        assertThat(found).isEmpty();
    }

    // ─── save and findById ────────────────────────────────────────────────────
    
    // 1.  Saves Dave → ensures userId is generated
    @Test
    void save_persistsUser() {
        User dave = new User();
        dave.setName("Dave");
        dave.setRole(Role.Manager);
        dave.setEmail("dave@bank.com");
        dave.setPhone("4444444444");
        dave.setStatus("Active");
        dave.setPassword("pass4");
        User saved = userRepository.save(dave);
        assertThat(saved.getUserId()).isNotNull();
    }
    
    // 2.  Finds Alice by ID.
    @Test
    void findById_existingUser_returnsPresent() {
        Optional<User> found = userRepository.findById(alice.getUserId());
        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("alice@bank.com");
    }
    // 3.  ID 9999 → empty result.
    @Test
    void findById_missingUser_returnsEmpty() {
        Optional<User> found = userRepository.findById(9999L);
        assertThat(found).isEmpty();
    }

    // ─── findAll ──────────────────────────────────────────────────────────────
    
    // 1. Returns Alice + Bob → size 2.
    @Test
    void findAll_returnsBothUsers() {
        List<User> all = userRepository.findAll();
        assertThat(all).hasSize(2);
    }

    // ─── delete ───────────────────────────────────────────────────────────────
    
    // 1. Deletes Alice → ensures she’s gone.
    @Test
    void deleteById_removesUser() {
        userRepository.deleteById(alice.getUserId());
        Optional<User> found = userRepository.findById(alice.getUserId());
        assertThat(found).isEmpty();
    }
    
    // 2. Alice exists → true.
    @Test
    void existsById_existingUser_returnsTrue() {
        assertThat(userRepository.existsById(alice.getUserId())).isTrue();
    }
    
    // 3. ID 9999 → false.
    @Test
    void existsById_nonExistingUser_returnsFalse() {
        assertThat(userRepository.existsById(9999L)).isFalse();
    }
}
