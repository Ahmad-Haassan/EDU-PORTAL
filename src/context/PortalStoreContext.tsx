import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  PORTAL_STORAGE_KEY,
  createLeaveRequestRecord,
  loadPortalState,
  publishCampusNotice,
  resetPortalState,
  savePortalState,
  settleChallan,
  updateAdmissionApplicationStatus,
  updateAssignmentStatus,
  updateRosterAttendance,
} from '../services/portalService';
import type {
  AdmissionApplicant,
  AdmissionStatus,
  AssignmentItem,
  CampusNotice,
  CampusNoticeInput,
  FeeChallan,
  LeaveRequest,
  LeaveRequestInput,
  PortalPersistedState,
  RosterAttendanceStatus,
  RosterStudent,
  ValidationResult,
} from '../types/portal';

export interface PortalStoreContextValue {
  // Shared reactive domain state
  assignments: AssignmentItem[];
  challans: FeeChallan[];
  notices: CampusNotice[];
  leaveRequests: LeaveRequest[];
  ptmConfirmed: boolean;
  admissionsQueue: AdmissionApplicant[];
  teacherRoster: RosterStudent[];
  lastSavedAt: string;
  storageError: string | null;

  // Typed domain actions
  submitAssignment: (
    assignmentId: string,
    nextStatus?: AssignmentItem['status'],
    score?: string
  ) => ValidationResult<AssignmentItem>;
  payChallan: (challanId: string) => ValidationResult<FeeChallan>;
  publishNotice: (input: CampusNoticeInput) => ValidationResult<CampusNotice>;
  submitLeaveRequest: (input: LeaveRequestInput) => ValidationResult<LeaveRequest>;
  togglePtmConfirm: (forceValue?: boolean) => boolean;
  updateAdmissionStatus: (
    applicantId: string,
    status: AdmissionStatus
  ) => ValidationResult<AdmissionApplicant>;
  markRosterStatus: (
    studentId: string,
    status: RosterAttendanceStatus
  ) => ValidationResult<RosterStudent>;
  resetDemoData: () => void;
}

const PortalStoreContext = createContext<PortalStoreContextValue | undefined>(undefined);

export function PortalStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalPersistedState>(() => loadPortalState());
  const [storageError, setStorageError] = useState<string | null>(null);
  const stateRef = useRef<PortalPersistedState>(state);
  const isInitialMount = useRef<boolean>(true);

  stateRef.current = state;

  // Persist every state change to localStorage with schema guard
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const initialSave = savePortalState(state);
      if (!initialSave.ok) {
        setStorageError(initialSave.error);
      }
      return;
    }

    const result = savePortalState(state);
    if (!result.ok) {
      setStorageError(result.error);
    } else if (storageError !== null) {
      setStorageError(null);
    }
  }, [state]);

  // Cross-tab synchronization if portal is opened in multiple windows
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PORTAL_STORAGE_KEY) {
        const synced = loadPortalState();
        stateRef.current = synced;
        setState(synced);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const commitState = useCallback((next: PortalPersistedState) => {
    const stamped: PortalPersistedState = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    stateRef.current = stamped;
    setState(stamped);
  }, []);

  const submitAssignment = useCallback(
    (
      assignmentId: string,
      nextStatus: AssignmentItem['status'] = 'submitted',
      score?: string
    ): ValidationResult<AssignmentItem> => {
      const current = stateRef.current;
      const result = updateAssignmentStatus(
        current.assignments,
        assignmentId,
        nextStatus,
        score
      );
      if (!result.ok) return result;

      commitState({
        ...current,
        assignments: result.data.assignments,
      });
      return { ok: true, data: result.data.updated };
    },
    [commitState]
  );

  const payChallan = useCallback(
    (challanId: string): ValidationResult<FeeChallan> => {
      const current = stateRef.current;
      const result = settleChallan(current.challans, challanId);
      if (!result.ok) return result;

      commitState({
        ...current,
        challans: result.data.challans,
      });
      return { ok: true, data: result.data.settled };
    },
    [commitState]
  );

  const publishNotice = useCallback(
    (input: CampusNoticeInput): ValidationResult<CampusNotice> => {
      const current = stateRef.current;
      const result = publishCampusNotice(current.notices, input);
      if (!result.ok) return result;

      commitState({
        ...current,
        notices: result.data.notices,
      });
      return { ok: true, data: result.data.created };
    },
    [commitState]
  );

  const submitLeaveRequest = useCallback(
    (input: LeaveRequestInput): ValidationResult<LeaveRequest> => {
      const current = stateRef.current;
      const result = createLeaveRequestRecord(current.leaveRequests, input);
      if (!result.ok) return result;

      commitState({
        ...current,
        leaveRequests: result.data.leaveRequests,
      });
      return { ok: true, data: result.data.created };
    },
    [commitState]
  );

  const togglePtmConfirm = useCallback(
    (forceValue?: boolean): boolean => {
      const current = stateRef.current;
      const nextValue = typeof forceValue === 'boolean' ? forceValue : !current.ptmConfirmed;
      commitState({
        ...current,
        ptmConfirmed: nextValue,
      });
      return nextValue;
    },
    [commitState]
  );

  const updateAdmissionStatus = useCallback(
    (applicantId: string, status: AdmissionStatus): ValidationResult<AdmissionApplicant> => {
      const current = stateRef.current;
      const result = updateAdmissionApplicationStatus(
        current.admissionsQueue,
        applicantId,
        status
      );
      if (!result.ok) return result;

      commitState({
        ...current,
        admissionsQueue: result.data.admissions,
      });
      return { ok: true, data: result.data.updated };
    },
    [commitState]
  );

  const markRosterStatus = useCallback(
    (studentId: string, status: RosterAttendanceStatus): ValidationResult<RosterStudent> => {
      const current = stateRef.current;
      const result = updateRosterAttendance(current.teacherRoster, studentId, status);
      if (!result.ok) return result;

      commitState({
        ...current,
        teacherRoster: result.data.roster,
      });
      return { ok: true, data: result.data.updated };
    },
    [commitState]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetPortalState();
    stateRef.current = fresh;
    setState(fresh);
    setStorageError(null);
  }, []);

  const value = useMemo<PortalStoreContextValue>(
    () => ({
      assignments: state.assignments,
      challans: state.challans,
      notices: state.notices,
      leaveRequests: state.leaveRequests,
      ptmConfirmed: state.ptmConfirmed,
      admissionsQueue: state.admissionsQueue,
      teacherRoster: state.teacherRoster,
      lastSavedAt: state.updatedAt,
      storageError,
      submitAssignment,
      payChallan,
      publishNotice,
      submitLeaveRequest,
      togglePtmConfirm,
      updateAdmissionStatus,
      markRosterStatus,
      resetDemoData,
    }),
    [
      state,
      storageError,
      submitAssignment,
      payChallan,
      publishNotice,
      submitLeaveRequest,
      togglePtmConfirm,
      updateAdmissionStatus,
      markRosterStatus,
      resetDemoData,
    ]
  );

  return (
    <PortalStoreContext.Provider value={value}>
      {children}
    </PortalStoreContext.Provider>
  );
}

export function usePortalStore(): PortalStoreContextValue {
  const ctx = useContext(PortalStoreContext);
  if (!ctx) {
    throw new Error('usePortalStore must be used within a PortalStoreProvider.');
  }
  return ctx;
}
