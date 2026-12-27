import { api } from '../browser';
import type {
  ContactSource,
  CreateSeatRequestInput,
  OwnerContact,
  SeatRequest,
  SeatRequestPage,
  StudentProfile,
  UpdateStudentProfileInput,
} from '../types';

// `/student/*` — role STUDENT (APPLICATION_FLOWS FR-62, FR-100, FR-101).

export const studentApi = {
  /** FR-100: replaces the whole occupation block (left-out fields are cleared). */
  updateProfile: (input: UpdateStudentProfileInput) =>
    api.patch<StudentProfile>('/student/profile', input),

  /** FR-62: reveals owner phone / WhatsApp; logs CONTACT_REVEALED; 429 after the daily limit. */
  revealContact: (slug: string, source: ContactSource = 'DIRECT') =>
    api.get<OwnerContact>(`/student/hostels/${encodeURIComponent(slug)}/contact`, {
      query: { source },
    }),

  /** FR-101: ask the hostel for a seat; the owner / warden accepts or rejects it. */
  createSeatRequest: (input: CreateSeatRequestInput) =>
    api.post<SeatRequest>('/student/seat-requests', input),

  /** My requests, newest first. */
  seatRequests: (cursor?: string, signal?: AbortSignal) =>
    api.get<SeatRequestPage>('/student/seat-requests', { query: { cursor }, signal }),

  /** Pending requests only (`409 CONFLICT` otherwise). */
  cancelSeatRequest: (id: string) =>
    api.post<SeatRequest>(`/student/seat-requests/${encodeURIComponent(id)}/cancel`),
};
