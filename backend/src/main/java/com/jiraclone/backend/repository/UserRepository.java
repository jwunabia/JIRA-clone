package com.jiraclone.backend.repository;

import com.jiraclone.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Handles all database operations for User.
 * JpaRepository gives us save, findById, findAll, delete, etc. for free.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Spring Data auto-generates this query from the method name:
    // SELECT * FROM users WHERE email = ?
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
