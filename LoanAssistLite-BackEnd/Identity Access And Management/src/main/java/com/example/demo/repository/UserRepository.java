package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.entity.User.Status;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    public List<User> findByRole(Role role);

    public List<User> findByStatus(String status);

    public User findByEmail(String email);

    @Query("SELECT u FROM User u WHERE LOWER(u.email) = LOWER(:email) ORDER BY u.userId DESC")
    public List<User> findAllByEmailIgnoreCase(@Param("email") String email);


   {/* LOWER(u.email) = LOWER(:email): This performs a case-insensitive search 
   by converting both the database field and the input parameter to lowercase. */}    
   {/* @Param("email"): Explicitly maps the method parameter String email
     to the :email placeholder in the query string. */}                                                           
}
