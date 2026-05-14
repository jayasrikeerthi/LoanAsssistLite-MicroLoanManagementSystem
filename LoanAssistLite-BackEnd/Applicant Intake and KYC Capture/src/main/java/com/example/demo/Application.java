package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestTemplate;

@SpringBootApplication
@EnableDiscoveryClient // Registers this service with a discovery server like Eureka
public class Application {

	public static void main(String[] args)
	{
		SpringApplication.run(Application.class, args);
	}	
		@Bean
		@LoadBalanced // Instead of calling services by IP/port, you can call them by service name (e.g., http://PRODUCT-SERVICE/...).
		public RestTemplate getRestTemplate()
		{
			return new RestTemplate();
		}
}

// This class is the bootstrapper of your microservice.
