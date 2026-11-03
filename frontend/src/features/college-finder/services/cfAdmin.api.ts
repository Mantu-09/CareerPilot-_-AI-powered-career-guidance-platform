/**
 * College Finder — Admin API Service
 *
 * Client methods for data health dashboard, bulk CSV imports,
 * single-record CRUD, and match candidate review queue.
 */

import { API_BASE_URL } from '../../../config/apiBaseUrl';

const BASE_PREFIX = `${API_BASE_URL}/api/v1/cf`;

function getAuthHeaders(isJson = true): HeadersInit {
  const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export async function fetchDashboardMetrics() {
  const res = await fetch(`${BASE_PREFIX}/admin/dashboard`, {
    headers: getAuthHeaders(),
  });
  return res.json();
}

// ── Bulk CSV Import ───────────────────────────────────────────────────────────

export async function downloadImportTemplate(type: 'fees' | 'placements' | 'cutoffs' | 'programmes') {
  const res = await fetch(`${BASE_PREFIX}/admin/import/${type}/template`, {
    headers: getAuthHeaders(false),
  });
  if (!res.ok) {
    throw new Error(`Failed to download template for ${type}`);
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cf_${type}_template.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export async function previewCsvImport(type: 'fees' | 'placements' | 'cutoffs' | 'programmes', file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_PREFIX}/admin/import/${type}/preview`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: formData,
  });
  return res.json();
}

export async function confirmCsvImport(type: 'fees' | 'placements' | 'cutoffs' | 'programmes', previewToken: string) {
  const res = await fetch(`${BASE_PREFIX}/admin/import/${type}/confirm`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ previewToken }),
  });
  return res.json();
}

// ── Match Review Queue ────────────────────────────────────────────────────────

export async function fetchMatchCandidates(status = 'pending', page = 1, limit = 20) {
  const res = await fetch(`${BASE_PREFIX}/admin/candidates?status=${encodeURIComponent(status)}&page=${page}&limit=${limit}`, {
    headers: getAuthHeaders(),
  });
  return res.json();
}

export async function approveMatchCandidate(id: string, collegeId?: string) {
  const body: any = {};
  if (collegeId) body.collegeId = collegeId;

  const res = await fetch(`${BASE_PREFIX}/admin/candidates/${id}/approve`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function rejectMatchCandidate(id: string) {
  const res = await fetch(`${BASE_PREFIX}/admin/candidates/${id}/reject`, {
    method: 'POST',
    headers: getAuthHeaders(true),
  });
  return res.json();
}

// ── Single Record CRUD ────────────────────────────────────────────────────────

// Fees
export async function createFeeRecord(data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/fees`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateFeeRecord(id: string, data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/fees/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteFeeRecord(id: string) {
  const res = await fetch(`${BASE_PREFIX}/admin/fees/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(true),
  });
  return res.json();
}

// Placements
export async function createPlacementRecord(data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/placements`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updatePlacementRecord(id: string, data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/placements/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deletePlacementRecord(id: string) {
  const res = await fetch(`${BASE_PREFIX}/admin/placements/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(true),
  });
  return res.json();
}

// Cutoffs
export async function createCutoffRecord(data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/cutoffs`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateCutoffRecord(id: string, data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/cutoffs/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteCutoffRecord(id: string) {
  const res = await fetch(`${BASE_PREFIX}/admin/cutoffs/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(true),
  });
  return res.json();
}

// Programmes
export async function createProgrammeRecord(data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/programmes`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateProgrammeRecord(id: string, data: any) {
  const res = await fetch(`${BASE_PREFIX}/admin/programmes/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteProgrammeRecord(id: string) {
  const res = await fetch(`${BASE_PREFIX}/admin/programmes/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(true),
  });
  return res.json();
}

// College Lookup
export async function searchCollegesForAdmin(query: string) {
  const res = await fetch(`${BASE_PREFIX}/suggest?q=${encodeURIComponent(query)}&limit=10`, {
    headers: getAuthHeaders(),
  });
  return res.json();
}

export async function getCollegeDetailForAdmin(slugOrId: string) {
  const res = await fetch(`${BASE_PREFIX}/colleges/${encodeURIComponent(slugOrId)}`, {
    headers: getAuthHeaders(),
  });
  return res.json();
}
