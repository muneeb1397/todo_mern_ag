// ============================================================
// mobile/src/context/TodoContext.js — Global Mobile Todo Context
// ============================================================

import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';

const TodoContext = createContext(null);

export const TodoProvider = ({ children }) => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch todos with optional query filters (search, status, priority, sort)
  const fetchTodos = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/todos', { params });
      setTodos(res.data.todos || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load todos from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new todo
  const createTodo = async (todoData) => {
    try {
      const res = await api.post('/todos', todoData);
      const newTodo = res.data.todo;
      setTodos((prev) => [newTodo, ...prev]);
      return { success: true, todo: newTodo };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create todo';
      return { success: false, error: msg };
    }
  };

  // Update a todo
  const updateTodo = async (id, todoData) => {
    try {
      const res = await api.put(`/todos/${id}`, todoData);
      const updated = res.data.todo;
      setTodos((prev) => prev.map((item) => (item._id === id ? updated : item)));
      return { success: true, todo: updated };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update todo';
      return { success: false, error: msg };
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id) => {
    // Optimistic update
    setTodos((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, completed: !item.completed } : item
      )
    );

    try {
      const res = await api.patch(`/todos/${id}/toggle`);
      const updated = res.data.todo;
      setTodos((prev) => prev.map((item) => (item._id === id ? updated : item)));
    } catch (err) {
      // Revert if request fails
      fetchTodos();
    }
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    // Optimistic removal
    setTodos((prev) => prev.filter((item) => item._id !== id));

    try {
      await api.delete(`/todos/${id}`);
      return { success: true };
    } catch (err) {
      fetchTodos(); // Revert on failure
      return { success: false, error: 'Failed to delete todo' };
    }
  };

  return (
    <TodoContext.Provider
      value={{
        todos,
        loading,
        error,
        fetchTodos,
        createTodo,
        updateTodo,
        toggleTodo,
        deleteTodo,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
};

export const useTodos = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
};
