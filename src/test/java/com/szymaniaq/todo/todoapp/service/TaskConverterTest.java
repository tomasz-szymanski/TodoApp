package com.szymaniaq.todo.todoapp.service;

import com.szymaniaq.todo.todoapp.model.Task;
import com.szymaniaq.todo.todoapp.model.TaskStatus;
import com.szymaniaq.todo.todoapp.repository.TaskEntity;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class TaskConverterTest {

    @Test
    void toModel_ShouldConvertAllFields() {
        // Given
        TaskEntity entity = new TaskEntity();
        entity.setId(1L);
        entity.setDate(LocalDate.now());
        entity.setDeadline(LocalDateTime.now().plusDays(1));
        entity.setName("Test Task");
        entity.setDescription("Test Description");
        entity.setTaskStatus(TaskStatus.OPEN);

        // When
        Task model = TaskConverter.toModel(entity);

        // Then
        assertNotNull(model);
        assertEquals(entity.getId(), model.id());
        assertEquals(entity.getDate(), model.date());
        assertEquals(entity.getDeadline(), model.deadline());
        assertEquals(entity.getName(), model.name());
        assertEquals(entity.getDescription(), model.description());
        assertEquals(entity.getTaskStatus(), model.taskStatus());
    }

    @Test
    void toEntity_ShouldConvertAllFields() {
        // Given
        Task model = new Task(
                1L,
                LocalDate.now(),
                LocalDateTime.now().plusDays(1),
                "Test Task",
                "Test Description",
                TaskStatus.IN_PROGRESS
        );

        // When
        TaskEntity entity = TaskConverter.toEntity(model);

        // Then
        assertNotNull(entity);
        assertEquals(model.id(), entity.getId());
        assertEquals(model.date(), entity.getDate());
        assertEquals(model.deadline(), entity.getDeadline());
        assertEquals(model.name(), entity.getName());
        assertEquals(model.description(), entity.getDescription());
        assertEquals(model.taskStatus(), entity.getTaskStatus());
    }
}
