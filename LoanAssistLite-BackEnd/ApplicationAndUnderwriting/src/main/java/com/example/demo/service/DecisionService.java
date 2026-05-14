package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.ApplicationDecisionresponseDTO;
import com.example.demo.dto.DecisionDTO;

public interface DecisionService {
	    public DecisionDTO createDecision(DecisionDTO decisionDTO);
	    public ApplicationDecisionresponseDTO fetchByDecisionId(Long decisionId);
	    public ApplicationDecisionresponseDTO fetchDecisionByApplicationId(Long applicationId);
	    public List<ApplicationDecisionresponseDTO> fetchAllDecisions();
	    public List<DecisionDTO> fetchDecisionsByType(String decisionType);
	    public ApplicationDecisionresponseDTO getDecisionResponseByApplicationId(Long applicationId);
	    public DecisionDTO updateDecision(Long decisionId, DecisionDTO decisionDTO);
	    public  String deleteDecision(Long decisionId);
	}


