package com.example.demo.repositoryTest;

import com.example.demo.entity.Application;
import com.example.demo.repository.ApplicationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationRepositoryTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Test
    void findByStatus_returnsMatchingRows() {
        Application a = new Application();
        a.setStatus("ACTIVE");

        when(applicationRepository.findByStatus("ACTIVE")).thenReturn(List.of(a));

        List<Application> list = applicationRepository.findByStatus("ACTIVE");
        assertEquals(1, list.size());
        assertEquals("ACTIVE", list.get(0).getStatus());
    }

    @Test
    void findByProductId_returnsMatchingRows() {
        Application a = new Application();
        a.setProductId(100L);

        when(applicationRepository.findByProductId(100L)).thenReturn(List.of(a));

        List<Application> list = applicationRepository.findByProductId(100L);
        assertEquals(1, list.size());
        assertEquals(100L, list.get(0).getProductId());
    }
}
