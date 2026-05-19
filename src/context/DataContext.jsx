import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { seedData } from '../data/mockData';
import * as storage from '../utils/storage';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  // Seed data on first load
  useEffect(() => { seedData(); }, []);

  // Version counter to trigger re-renders when data changes
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion(v => v + 1), []);

  // ---- Goals ----
  const getGoals = useCallback(() => storage.getAll('goals'), [version]);

  const getGoalsByEmployee = useCallback((empId) =>
    storage.getWhere('goals', g => g.employeeId === empId), [version]);

  const getGoalById = useCallback((id) =>
    storage.getById('goals', id), [version]);

  const addGoal = useCallback((goal) => {
    storage.addItem('goals', goal);
    refresh();
  }, [refresh]);

  const updateGoal = useCallback((id, updates) => {
    storage.updateItem('goals', id, updates);
    refresh();
  }, [refresh]);

  const deleteGoal = useCallback((id) => {
    storage.removeItem('goals', id);
    refresh();
  }, [refresh]);

  const submitGoals = useCallback((empId) => {
    storage.updateWhere('goals',
      g => g.employeeId === empId && g.status === 'draft',
      { status: 'submitted', submittedAt: new Date().toISOString() }
    );
    addAuditLog({
      id: `LOG${Date.now()}`,
      action: 'goals_submitted',
      entityType: 'goal_sheet',
      entityId: empId,
      performedBy: empId,
      performedByName: storage.getById('users', empId)?.name || empId,
      details: `Goal sheet submitted for review`,
      timestamp: new Date().toISOString(),
    });
    refresh();
  }, [refresh]);

  const approveGoals = useCallback((empId, managerId) => {
    storage.updateWhere('goals',
      g => g.employeeId === empId && g.status === 'submitted',
      { status: 'locked', approvedAt: new Date().toISOString() }
    );
    addAuditLog({
      id: `LOG${Date.now()}`,
      action: 'goal_approved',
      entityType: 'goal_sheet',
      entityId: empId,
      performedBy: managerId,
      performedByName: storage.getById('users', managerId)?.name || managerId,
      details: `Approved and locked goal sheet for ${storage.getById('users', empId)?.name || empId}`,
      timestamp: new Date().toISOString(),
    });
    refresh();
  }, [refresh]);

  const returnGoals = useCallback((empId, managerId, comment) => {
    storage.updateWhere('goals',
      g => g.employeeId === empId && g.status === 'submitted',
      { status: 'returned' }
    );
    addAuditLog({
      id: `LOG${Date.now()}`,
      action: 'goals_returned',
      entityType: 'goal_sheet',
      entityId: empId,
      performedBy: managerId,
      performedByName: storage.getById('users', managerId)?.name || managerId,
      details: `Goals returned for rework: ${comment}`,
      timestamp: new Date().toISOString(),
    });
    refresh();
  }, [refresh]);

  const resubmitGoals = useCallback((empId) => {
    storage.updateWhere('goals',
      g => g.employeeId === empId && g.status === 'returned',
      { status: 'submitted', submittedAt: new Date().toISOString() }
    );
    refresh();
  }, [refresh]);

  const unlockGoals = useCallback((empId, adminId) => {
    storage.updateWhere('goals',
      g => g.employeeId === empId && g.status === 'locked',
      { status: 'draft', approvedAt: null }
    );
    addAuditLog({
      id: `LOG${Date.now()}`,
      action: 'goals_unlocked',
      entityType: 'goal_sheet',
      entityId: empId,
      performedBy: adminId,
      performedByName: storage.getById('users', adminId)?.name || adminId,
      details: `Goals unlocked for editing by Admin for ${storage.getById('users', empId)?.name || empId}`,
      timestamp: new Date().toISOString(),
    });
    refresh();
  }, [refresh]);

  // ---- Check-ins ----
  const getCheckins = useCallback(() => storage.getAll('checkins'), [version]);

  const getCheckinsByEmployee = useCallback((empId, quarter) =>
    storage.getWhere('checkins', c => c.employeeId === empId && (!quarter || c.quarter === quarter)), [version]);

  const addCheckin = useCallback((checkin) => {
    storage.addItem('checkins', checkin);
    refresh();
  }, [refresh]);

  const updateCheckin = useCallback((id, updates) => {
    storage.updateItem('checkins', id, updates);
    refresh();
  }, [refresh]);

  const upsertCheckin = useCallback((checkin) => {
    const existing = storage.getById('checkins', checkin.id);
    if (existing) {
      storage.updateItem('checkins', checkin.id, checkin);
    } else {
      storage.addItem('checkins', checkin);
    }
    refresh();
  }, [refresh]);

  // ---- Audit Logs ----
  const getAuditLogs = useCallback(() => storage.getAll('auditLogs'), [version]);

  const addAuditLog = useCallback((log) => {
    storage.addItem('auditLogs', log);
  }, []);

  // ---- Users ----
  const getUsers = useCallback(() => storage.getAll('users'), [version]);

  const getUserById = useCallback((id) =>
    storage.getById('users', id), [version]);

  const getTeamMembers = useCallback((managerId) =>
    storage.getWhere('users', u => u.managerId === managerId), [version]);

  // ---- Thrust Areas ----
  const getThrustAreas = useCallback(() => storage.getAll('thrustAreas'), [version]);

  // ---- Cycles ----
  const getCycles = useCallback(() => storage.getAll('cycles'), [version]);

  // ---- Shared Goals ----
  const getSharedGoals = useCallback(() => storage.getAll('sharedGoals'), [version]);

  // ---- Departments ----
  const getDepartments = useCallback(() => storage.getAll('departments'), [version]);

  // ---- UoM Types ----
  const getUomTypes = useCallback(() => storage.getAll('uomTypes'), [version]);

  // ---- Reset ----
  const resetAllData = useCallback(() => {
    const { resetData } = require('../data/mockData');
    resetData();
    refresh();
  }, [refresh]);

  const value = {
    // Goals
    getGoals, getGoalsByEmployee, getGoalById,
    addGoal, updateGoal, deleteGoal,
    submitGoals, approveGoals, returnGoals, resubmitGoals, unlockGoals,
    // Check-ins
    getCheckins, getCheckinsByEmployee, addCheckin, updateCheckin, upsertCheckin,
    // Audit
    getAuditLogs, addAuditLog,
    // Users
    getUsers, getUserById, getTeamMembers,
    // Config
    getThrustAreas, getCycles, getSharedGoals, getDepartments, getUomTypes,
    // Reset
    resetAllData, refresh,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
