package com.example.demo.repository;

import com.example.demo.entity.CollectionAction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CollectionActionRepository extends JpaRepository<CollectionAction, Long> {

    List<CollectionAction> findByLoanID(Long loanID);

    List<CollectionAction> findByPerformedBy(String performedBy);

	Optional<CollectionAction> findByActionType(String actionType);
}