import { useCallback } from 'react';
import { useUserContext, UserAction } from '../context/UserContext';
import { userApi, User } from '../services/api';

export function useUsers() {
  const { state, dispatch } = useUserContext();

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, [dispatch]);

  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, [dispatch]);

  const setSearchTerm = useCallback((term: string) => {
    dispatch({ type: 'SET_SEARCH_TERM', payload: term });
  }, [dispatch]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      clearError();
      const response = await userApi.getAllUsers();
      dispatch({ type: 'SET_USERS', payload: response.data });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch users');
    }
  }, [setLoading, setError, clearError, dispatch]);

  const searchUsers = useCallback(async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      fetchUsers();
      return;
    }

    try {
      setLoading(true);
      clearError();
      const response = await userApi.searchUsers(searchTerm);
      dispatch({ type: 'SET_USERS', payload: response.data });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to search users');
    }
  }, [setLoading, setError, clearError, dispatch, fetchUsers]);

  const createUser = useCallback(async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      clearError();
      const response = await userApi.createUser(userData);
      dispatch({ type: 'ADD_USER', payload: response.data });
      return response.data;
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create user');
      throw error;
    }
  }, [setLoading, setError, clearError, dispatch]);

  const updateUser = useCallback(async (id: number, userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      clearError();
      const response = await userApi.updateUser(id, userData);
      dispatch({ type: 'UPDATE_USER', payload: response.data });
      return response.data;
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update user');
      throw error;
    }
  }, [setLoading, setError, clearError, dispatch]);

  const deleteUser = useCallback(async (id: number) => {
    try {
      setLoading(true);
      clearError();
      await userApi.deleteUser(id);
      dispatch({ type: 'DELETE_USER', payload: id });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to delete user');
      throw error;
    }
  }, [setLoading, setError, clearError, dispatch]);

  const getUserById = useCallback(async (id: number) => {
    try {
      setLoading(true);
      clearError();
      const response = await userApi.getUserById(id);
      return response.data;
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch user');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError, clearError]);

  return {
    // State
    users: state.users,
    loading: state.loading,
    error: state.error,
    searchTerm: state.searchTerm,
    
    // Actions
    fetchUsers,
    searchUsers,
    createUser,
    updateUser,
    deleteUser,
    getUserById,
    setSearchTerm,
    clearError,
  };
}