// ============================================================
// src/context/TodoContext.jsx — Global Todo State Management
// ============================================================
//
// This context manages ALL todo data and CRUD operations.
// It acts as a "single source of truth" for todos.
//
// WHAT IS A "SINGLE SOURCE OF TRUTH"?
//   When multiple components need the same data, it's best to
//   store that data in ONE place. If todos were stored in 5
//   different components, keeping them in sync would be a nightmare.
//   Instead, they all READ from and WRITE to this one context.
//
// DATA FLOW:
//   TodoContext (state + functions)
//     ├── DashboardPage   (reads todos, calls fetchTodos)
//     ├── TodoCard        (calls toggleTodo, deleteTodo)
//     ├── TodoForm        (calls createTodo, updateTodo)
//     └── FilterBar       (sets filters, reads todos)
// ============================================================

import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const TodoContext = createContext(null);

export const TodoProvider = ({ children }) => {
  // ------ State ------
  const [todos, setTodos] = useState([]);       // Array of all todos
  const [loading, setLoading] = useState(false); // Whether fetching is in progress
  const [error, setError] = useState(null);      // Error message if fetch fails

  // ============================================================
  // fetchTodos — Load all todos from the server
  // ============================================================
  // Accepts filter params (completed, priority, search, sort)
  // and passes them as URL query parameters.
  //
  // Example URL: GET /api/todos?completed=false&priority=high&sort=dueDate
  const fetchTodos = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/todos', { params }); // 'params' becomes query string
      setTodos(res.data.todos);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load todos');
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================================
  // createTodo — Add a new todo
  // ============================================================
  const createTodo = useCallback(async (todoData) => {
    const res = await api.post('/todos', todoData);
    // Add the new todo to the BEGINNING of the list (newest first)
    // instead of refetching all todos — more efficient!
    setTodos((prev) => [res.data.todo, ...prev]);
    toast.success('Task created! ✅');
    return res.data.todo;
  }, []);

  // ============================================================
  // updateTodo — Edit an existing todo
  // ============================================================
  const updateTodo = useCallback(async (id, todoData) => {
    const res = await api.put(`/todos/${id}`, todoData);
    // Use .map() to replace the old todo with the updated one.
    // All other todos remain unchanged.
    setTodos((prev) =>
      prev.map((todo) => (todo._id === id ? res.data.todo : todo))
    );
    toast.success('Task updated! ✏️');
    return res.data.todo;
  }, []);

  // ============================================================
  // toggleTodo — Toggle completed status
  // ============================================================
  const toggleTodo = useCallback(async (id) => {
    const res = await api.patch(`/todos/${id}/toggle`);
    setTodos((prev) =>
      prev.map((todo) => (todo._id === id ? res.data.todo : todo))
    );
  }, []);

  // ============================================================
  // deleteTodo — Remove a todo
  // ============================================================
  const deleteTodo = useCallback(async (id) => {
    await api.delete(`/todos/${id}`);
    // Use .filter() to return all todos EXCEPT the deleted one
    setTodos((prev) => prev.filter((todo) => todo._id !== id));
    toast.success('Task deleted');
  }, []);

  const value = {
    todos,
    loading,
    error,
    fetchTodos,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
  };

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export const useTodos = () => {
  const context = useContext(TodoContext);
  if (!context) throw new Error('useTodos must be used inside a <TodoProvider>');
  return context;
};
