package com.example.demo.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entities.UnderwritingChecklist;

public interface UnderwritingChecklistRepo
        extends JpaRepository<UnderwritingChecklist, Long> {

    List<UnderwritingChecklist> findByApplicationId(Long applicationId);
}