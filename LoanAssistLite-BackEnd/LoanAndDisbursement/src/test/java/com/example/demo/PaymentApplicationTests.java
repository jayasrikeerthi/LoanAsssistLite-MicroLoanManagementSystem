package com.example.demo;

import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestTemplate;

class PaymentApplicationTests {

	@Test
	void shouldCreateRestTemplateBean() {
		PaymentApplication app = new PaymentApplication();
		RestTemplate restTemplate = app.getRestTemplate();
		org.junit.jupiter.api.Assertions.assertNotNull(restTemplate);
	}

}
