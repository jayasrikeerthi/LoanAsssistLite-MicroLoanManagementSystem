package com.example.demo.repository;
 
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entities.Decision;
 
public interface DecisionRepo extends JpaRepository<Decision, Long>{

	Optional<Decision> findByApplicationId(Long applicationId);

	List<Decision> findByDecisionTypeIgnoreCase(String decisionType);
 
}

 