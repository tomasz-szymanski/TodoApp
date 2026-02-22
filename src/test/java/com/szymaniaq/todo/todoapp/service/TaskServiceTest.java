package com.szymaniaq.todo.todoapp.service;

import com.szymaniaq.todo.todoapp.model.Task;
import com.szymaniaq.todo.todoapp.model.TaskStatus;
import com.szymaniaq.todo.todoapp.repository.TaskEntity;
import com.szymaniaq.todo.todoapp.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    private TaskEntity taskEntity;
    private Task task;

    @BeforeEach
    void setUp() {
        taskEntity = new TaskEntity();
        taskEntity.setId(1L);
        taskEntity.setName("Test Task");
        taskEntity.setDate(LocalDate.now());
        taskEntity.setTaskStatus(TaskStatus.OPEN);

        task = TaskConverter.toModel(taskEntity);
    }

    @Test
    void findAll_ShouldReturnAllTasks() {
        // Given
        when(taskRepository.findAllOrderByIdDesc()).thenReturn(List.of(taskEntity));

        // When
        Iterable<Task> result = taskService.findAll();

        // Then
        List<Task> resultList = (List<Task>) result;
        assertEquals(1, resultList.size());
        assertEquals(task.id(), resultList.getFirst().id());
        assertEquals(task.name(), resultList.getFirst().name());
        verify(taskRepository).findAllOrderByIdDesc();
    }

    @Test
    void save_ShouldSaveAndReturnTask() {
        // Given
        when(taskRepository.save(any(TaskEntity.class))).thenReturn(taskEntity);

        // When
        Task savedTask = taskService.save(task);

        // Then
        assertNotNull(savedTask);
        assertEquals(task.id(), savedTask.id());
        assertEquals(task.name(), savedTask.name());
        verify(taskRepository).save(any(TaskEntity.class));
    }

    @Test
    void deleteById_ShouldCallRepository() {
        // When
        taskService.deleteById(1L);

        // Then
        verify(taskRepository).deleteById(1L);
    }

    @Test
    void updateStatus_WhenTaskExists_ShouldUpdateAndReturnTask() {
        // Given
        when(taskRepository.findById(1L)).thenReturn(Optional.of(taskEntity));
        when(taskRepository.save(any(TaskEntity.class))).thenReturn(taskEntity);

        // When
        Task updatedTask = taskService.updateStatus(1L, TaskStatus.IN_PROGRESS);

        // Then
        assertNotNull(updatedTask);
        assertEquals(TaskStatus.IN_PROGRESS, updatedTask.taskStatus());
        verify(taskRepository).findById(1L);
        verify(taskRepository).save(taskEntity);
    }

    @Test
    void updateStatus_WhenTaskDoesNotExist_ShouldReturnNull() {
        // Given
        when(taskRepository.findById(1L)).thenReturn(Optional.empty());

        // When
        Task updatedTask = taskService.updateStatus(1L, TaskStatus.CLOSED);

        // Then
        assertNull(updatedTask);
        verify(taskRepository).findById(1L);
        verify(taskRepository, never()).save(any());
    }
}
