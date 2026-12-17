package com.szymaniaq.todo.todoapp.model;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
public enum TaskStatus {
    OPEN,
    IN_PROGRESS,
    CLOSED,
    BLOCKED;

}
