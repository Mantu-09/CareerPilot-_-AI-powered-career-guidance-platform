# 🚀 Quick Start: Integrating Frontend with Comprehensive Admin APIs

## Overview
This guide shows you how to quickly update the frontend admin pages to use the new comprehensive backend APIs instead of mock data.

---

## Step 1: Create API Service Layer

Create a centralized API service for admin operations:

```typescript
// frontend/src/services/admin.service.ts

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

class AdminService {
  private getHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Support Tickets
  async getTickets(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/support/tickets?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async getTicketStats() {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/support/tickets/stats`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async updateTicket(id: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/support/tickets/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  }

  async addTicketMessage(id: string, content: string) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/support/tickets/${id}/messages`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ content })
    });
    return response.json();
  }

  // Bookings
  async getBookings(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/bookings?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async getBookingStats() {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/bookings/stats`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async updateBooking(id: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/bookings/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  }

  async cancelBooking(id: string, reason: string) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/bookings/${id}/cancel`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ cancellationReason: reason })
    });
    return response.json();
  }

  // Teacher Applications
  async getTeacherApplications(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/teachers/applications?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async getApplicationStats() {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/teachers/applications/stats`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async reviewApplication(id: string, status: 'approved' | 'rejected', reviewNotes: string) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/teachers/applications/${id}/review`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ status, reviewNotes })
    });
    return response.json();
  }

  // Financial
  async getTransactions(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/financial/transactions?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async getFinancialStats(period = '30d') {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/financial/transactions/stats?period=${period}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async getPayouts(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/financial/payouts?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async processPayout(id: string, status: string) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/financial/payouts/${id}/process`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ status })
    });
    return response.json();
  }

  // Content Management
  async getAnnouncements(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/content/announcements?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async createAnnouncement(data: any) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/content/announcements`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  }

  async getFAQs(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/content/faqs?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async createFAQ(data: any) {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/content/faqs`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  }

  async getCareers(params: any) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/content/careers?${query}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  // Reports
  async generateReport(reportType: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams({ reportType });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/reports/generate?${params}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  async exportCSV(reportType: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams({ reportType });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/reports/export-csv?${params}`, {
      headers: this.getHeaders()
    });
    return response.json();
  }
}

export const adminService = new AdminService();
```

---

## Step 2: Update Support Tickets Page

```typescript
// frontend/src/pages/admin/SupportTickets.tsx

import { adminService } from '../../services/admin.service';

// Replace the fetchTickets function:
const fetchTickets = async () => {
  setLoading(true);
  try {
    const params = {
      page,
      limit: 20,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      priority: priorityFilter !== 'all' ? priorityFilter : undefined,
      search
    };
    
    const result = await adminService.getTickets(params);
    
    if (result.success) {
      setTickets(result.data.tickets);
      setPagination(result.data.pagination);
    }
  } catch (error) {
    console.error('Error fetching tickets:', error);
    toast.error('Failed to fetch tickets');
  } finally {
    setLoading(false);
  }
};

// Fetch stats
const fetchStats = async () => {
  try {
    const result = await adminService.getTicketStats();
    if (result.success) {
      setStats(result.data);
    }
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
};
```

---

## Step 3: Update Booking Management Page

```typescript
// frontend/src/pages/admin/BookingManagement.tsx

const fetchBookings = async () => {
  setLoading(true);
  try {
    const params = {
      page,
      limit: 20,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      sessionType: typeFilter !== 'all' ? typeFilter : undefined,
      search
    };
    
    const result = await adminService.getBookings(params);
    
    if (result.success) {
      setBookings(result.data.bookings);
    }
  } catch (error) {
    console.error('Error fetching bookings:', error);
    toast.error('Failed to fetch bookings');
  } finally {
    setLoading(false);
  }
};

const handleCancelBooking = async (id: string, reason: string) => {
  try {
    const result = await adminService.cancelBooking(id, reason);
    if (result.success) {
      toast.success('Booking cancelled successfully');
      fetchBookings();
    }
  } catch (error) {
    toast.error('Failed to cancel booking');
  }
};
```

---

## Step 4: Update Teacher Approval Page

```typescript
// frontend/src/pages/admin/TeacherApproval.tsx

const fetchApplications = async () => {
  setLoading(true);
  try {
    const params = {
      page,
      limit: 20,
      status: statusFilter,
      search
    };
    
    const result = await adminService.getTeacherApplications(params);
    
    if (result.success) {
      setApplications(result.data.applications);
    }
  } catch (error) {
    console.error('Error fetching applications:', error);
  } finally {
    setLoading(false);
  }
};

const handleReview = async () => {
  if (!selectedApplication) return;
  
  try {
    const result = await adminService.reviewApplication(
      selectedApplication.id,
      reviewAction,
      reviewNotes
    );
    
    if (result.success) {
      toast.success(`Application ${reviewAction} successfully`);
      setShowReviewModal(false);
      fetchApplications();
    }
  } catch (error) {
    toast.error('Failed to review application');
  }
};
```

---

## Step 5: Update Financial Management Page

```typescript
// frontend/src/pages/admin/FinancialManagement.tsx

const fetchTransactions = async () => {
  setLoading(true);
  try {
    const params = {
      page,
      limit: 20,
      type: typeFilter !== 'all' ? typeFilter : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      search
    };
    
    const result = await adminService.getTransactions(params);
    
    if (result.success) {
      setTransactions(result.data.transactions);
    }
  } catch (error) {
    console.error('Error fetching transactions:', error);
  } finally {
    setLoading(false);
  }
};

const fetchFinancialStats = async () => {
  try {
    const result = await adminService.getFinancialStats('30d');
    
    if (result.success) {
      setFinancialStats(result.data);
    }
  } catch (error) {
    console.error('Error fetching financial stats:', error);
  }
};
```

---

## Step 6: Update Reports Export Page

```typescript
// frontend/src/pages/admin/ReportsExport.tsx

const generateReport = async () => {
  setGenerating(true);
  try {
    const result = await adminService.generateReport(
      reportType,
      startDate,
      endDate
    );
    
    if (result.success) {
      setReportData(result.data);
      toast.success('Report generated successfully');
    }
  } catch (error) {
    console.error('Error generating report:', error);
    toast.error('Failed to generate report');
  } finally {
    setGenerating(false);
  }
};

const exportCSV = async () => {
  try {
    const result = await adminService.exportCSV(
      reportType,
      startDate,
      endDate
    );
    
    if (result.success) {
      toast.success('Report exported successfully');
      // Handle CSV download
    }
  } catch (error) {
    toast.error('Failed to export report');
  }
};
```

---

## Step 7: Add Error Handling & Loading States

```typescript
// Add a global error handler
const handleAPIError = (error: any) => {
  if (error.response?.status === 401) {
    // Redirect to login
    window.location.href = '/login';
  } else if (error.response?.status === 403) {
    toast.error('You do not have permission to perform this action');
  } else {
    toast.error(error.message || 'An error occurred');
  }
};

// Add loading states
{loading ? (
  <div className="flex justify-center items-center py-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
  </div>
) : (
  // Your content
)}
```

---

## Step 8: Testing Checklist

- [ ] Support Tickets: List, filter, update, reply
- [ ] Bookings: List, filter, cancel, view details
- [ ] Teacher Applications: List, review, approve/reject
- [ ] Financial: Transactions list, payouts, statistics
- [ ] Content: Announcements, FAQs, Careers CRUD
- [ ] Reports: Generate, export different types
- [ ] Error handling: 401, 403, 500 errors
- [ ] Loading states: All async operations
- [ ] Pagination: Navigate pages
- [ ] Search: Real-time search
- [ ] Filters: Status, type, date range

---

## 🎉 Done!

Your frontend is now connected to the comprehensive backend APIs. All features work with real data instead of mocks!

**Next Steps**:
1. Run the database migration
2. Start the backend server
3. Test each admin page
4. Deploy to production

---

**Tip**: Use browser DevTools Network tab to debug API calls and responses.
