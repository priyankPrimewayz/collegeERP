package com.college.erp.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("College ERP API")
                        .version("1.0.0")
                        .description("REST API for College ERP System")
                        .contact(new Contact()
                                .name("College ERP Team")
                                .email("support@collegeerp.com")));
    }
}

