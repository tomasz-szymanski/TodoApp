package com.szymaniaq.todo.todoapp.rest;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.szymaniaq.todo.todoapp.model.Task;
import com.szymaniaq.todo.todoapp.model.TaskStatus;
import com.szymaniaq.todo.todoapp.service.TaskService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TaskController.class)
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean
    private TaskService taskService;

    @Test
    void findAll_ShouldReturn200WithTaskList() throws Exception {
        Task task1 = new Task(1L, null, null, "Task 1", "Desc 1", TaskStatus.OPEN);
        Task task2 = new Task(2L, null, null, "Task 2", "Desc 2", TaskStatus.IN_PROGRESS);
        when(taskService.findAll()).thenReturn(List.of(task1, task2));

        mockMvc.perform(get("/todo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Task 1"))
                .andExpect(jsonPath("$[0].taskStatus").value("OPEN"))
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].name").value("Task 2"))
                .andExpect(jsonPath("$[1].taskStatus").value("IN_PROGRESS"));
    }

    @Test
    void findAll_WhenNoTasks_ShouldReturnEmptyList() throws Exception {
        when(taskService.findAll()).thenReturn(List.of());

        mockMvc.perform(get("/todo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void addTask_ShouldReturn200WithSavedTask() throws Exception {
        Task task = new Task(null, null, null, "Buy groceries", "Milk and bread", null);
        Task saved = new Task(1L, null, null, "Buy groceries", "Milk and bread", TaskStatus.OPEN);
        when(taskService.save(any(Task.class))).thenReturn(saved);

        mockMvc.perform(post("/todo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(task)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Buy groceries"))
                .andExpect(jsonPath("$.description").value("Milk and bread"))
                .andExpect(jsonPath("$.taskStatus").value("OPEN"));
    }

    @Test
    void updateTaskStatus_WhenTaskExists_ShouldReturn200WithUpdatedTask() throws Exception {
        Task updated = new Task(1L, null, null, "Task 1", null, TaskStatus.CLOSED);
        when(taskService.updateStatus(1L, TaskStatus.CLOSED)).thenReturn(updated);

        mockMvc.perform(post("/todo/1/status/CLOSED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.taskStatus").value("CLOSED"));
    }

    @Test
    void updateTaskStatus_WhenTaskNotFound_ShouldReturn404() throws Exception {
        when(taskService.updateStatus(99L, TaskStatus.IN_PROGRESS)).thenReturn(null);

        mockMvc.perform(post("/todo/99/status/IN_PROGRESS"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteTask_ShouldReturn200() throws Exception {
        doNothing().when(taskService).deleteById(1L);

        mockMvc.perform(delete("/todo/1"))
                .andExpect(status().isOk());

        verify(taskService).deleteById(1L);
    }
}
