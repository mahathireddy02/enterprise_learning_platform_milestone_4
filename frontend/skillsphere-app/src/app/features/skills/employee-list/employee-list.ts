import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EmployeeService, Employee, DashboardStats } from '../employee.service';
import { AuthService } from '../../../core/auth.service';
import { SidebarComponent } from '../../../shared/layout/sidebar/sidebar';
import { HeaderComponent } from '../../../shared/layout/header/header';
import { StatCardComponent } from '../../../shared/stat-card/stat-card';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SidebarComponent,
    HeaderComponent,
    StatCardComponent
  ],
  template: `
    <div class="app-layout">
      <app-sidebar />
      
      <div class="content-wrapper">
        <app-header 
          title="Workforce Directory" 
          [role]="authService.role() || 'EMPLOYEE'" 
          [email]="authService.email() || ''"
          (logout)="authService.logout()"
        />
        
        <main class="main-content">
          <!-- Stat Cards -->
          <div class="stats-grid">
            <app-stat-card 
              title="Employees" 
              [value]="stats().employeesCount" 
              icon="users"
              trend="+4% this quarter"
            />
            <app-stat-card 
              title="Skills Tracked" 
              [value]="stats().skillsTrackedCount" 
              icon="activity"
              trend="+8 new skills"
            />
            <app-stat-card 
              title="Assessments" 
              [value]="stats().assessmentsThisMonthCount" 
              icon="award"
              trend="+12 this month"
            />
          </div>

          <!-- Table Actions -->
          <div class="actions-panel">
            <div class="filters-group">
              <div class="search-input-wrapper">
                <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input 
                  type="text" 
                  class="form-control search-input" 
                  placeholder="Search employees by name..." 
                  [(ngModel)]="searchQuery" 
                  (ngModelChange)="onSearchChange()"
                />
              </div>
              
              <div class="select-wrapper">
                <select class="form-control select-dept" [(ngModel)]="selectedDept" (change)="loadEmployees()">
                  <option value="">All Departments</option>
                  <option value="Engineering">Engineering</option>
                  <option value="HR">HR</option>
                  <option value="Product">Product</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>
            </div>
            
          </div>

          <!-- Employees Table -->
          @if (loading()) {
            <div class="loading-state">
              <div class="spinner"></div>
              <p>Loading employees...</p>
            </div>
          } @else if (filteredEmployees().length === 0) {
            <div class="empty-state">
              <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <h3>No employees found</h3>
              <p>No employees matched your criteria. Select another department or adjust search query.</p>
            </div>
          } @else {
            <div class="table-container animate-fade-in">
              <table class="dense-table" role="grid" aria-label="Employees List">
                <thead>
                  <tr>
                    <th scope="col">Employee Name</th>
                    <th scope="col">Role/Title</th>
                    <th scope="col">Department</th>
                    <th scope="col">Experience</th>
                    <th scope="col">Performance Rating</th>
                    <th scope="col" class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (emp of filteredEmployees(); track emp.id) {
                    <tr>
                      <td class="font-semibold">{{ emp.name }}</td>
                      <td>{{ emp.roleTitle }}</td>
                      <td>
                        <span class="dept-badge">{{ emp.department }}</span>
                      </td>
                      <td>{{ emp.experienceYears }} yrs</td>
                      <td>
                        <div class="rating-wrapper">
                          <svg class="star-icon" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span>{{ emp.rating | number:'1.1-2' }}</span>
                        </div>
                      </td>
                      <td class="text-right">
                        <div class="actions-wrapper">
                          <button class="btn-action-icon" (click)="viewDetails(emp.id)" title="View Details" aria-label="View Details">
                            <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                          </button>
                          @if (authService.role() === 'ADMIN' || authService.role() === 'HR_MANAGER') {
                            <button class="btn-action-icon btn-delete-icon" (click)="deleteEmployee(emp.id)" title="Delete Employee" aria-label="Delete Employee">
                              <svg class="action-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            
            <!-- Simple Pagination Info -->
            <div class="pagination-footer">
              <span>Showing {{ filteredEmployees().length }} of {{ totalElements() }} records</span>
              <div class="pagination-actions">
                <button class="btn btn-secondary btn-sm" [disabled]="pageIndex() === 0" (click)="prevPage()">Prev</button>
                <span class="page-num">Page {{ pageIndex() + 1 }}</span>
                <button class="btn btn-secondary btn-sm" [disabled]="pageIndex() >= totalPages() - 1" (click)="nextPage()">Next</button>
              </div>
            </div>
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      min-height: 100vh;
    }
    .content-wrapper {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      background-color: var(--bg-main);
      overflow-x: hidden;
      margin-bottom: 60px; /* offset bottom nav on mobile */
    }
    
    @media (min-width: 769px) {
      .content-wrapper {
        margin-bottom: 0;
      }
    }
    .main-content {
      padding: 32px;
      max-width: 1200px;
      width: 100%;
      margin: 0 auto;
    }
    .actions-panel {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 16px;
      flex-wrap: wrap;
    }
    .filters-group {
      display: flex;
      gap: 16px;
      flex-grow: 1;
      max-width: 600px;
      flex-wrap: wrap;
    }
    .search-input-wrapper {
      position: relative;
      flex-grow: 1;
      min-width: 200px;
    }
    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 16px;
      height: 16px;
      color: var(--text-muted);
    }
    .search-input {
      padding-left: 36px;
    }
    .select-wrapper {
      position: relative;
      min-width: 160px;
    }
    .select-dept {
      background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 10px center;
      background-size: 16px;
      padding-right: 36px;
      appearance: none;
    }
    .font-semibold {
      font-weight: 600;
      color: var(--text-primary);
    }
    .dept-badge {
      background-color: rgba(2, 132, 199, 0.1);
      color: var(--secondary-light);
      border: 1px solid rgba(2, 132, 199, 0.2);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
    }
    .rating-wrapper {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #fbbf24;
    }
    .star-icon {
      width: 16px;
      height: 16px;
    }
    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 24px;
      text-align: center;
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      color: var(--text-secondary);
    }
    .empty-icon {
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
      color: var(--text-muted);
    }
    .empty-state h3 {
      color: var(--text-primary);
      margin-bottom: 8px;
    }
    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid rgba(234, 88, 12, 0.2);
      border-radius: 50%;
      border-top-color: var(--primary-accent);
      animation: spin 1s linear infinite;
      margin-bottom: 16px;
    }
    .pagination-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 16px;
      font-size: 13px;
      color: var(--text-secondary);
      flex-wrap: wrap;
      gap: 12px;
    }
    .pagination-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .page-num {
      font-weight: 500;
      color: var(--text-primary);
    }
    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
    }
    .btn-action-icon {
      background: transparent;
      border: 1px solid var(--border-color);
      color: var(--text-secondary);
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      
      &:hover {
        background-color: rgba(234, 88, 12, 0.1);
        border-color: var(--primary-accent);
        color: var(--primary-light);
      }
    }
    .btn-delete-icon {
      margin-left: 8px;
      &:hover {
        background-color: rgba(239, 68, 68, 0.1);
        border-color: #ef4444;
        color: #f87171;
      }
    }
    .action-svg {
      width: 16px;
      height: 16px;
    }
    .actions-wrapper {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class EmployeeListComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Signals
  readonly stats = signal<DashboardStats>({
    employeesCount: 0,
    skillsTrackedCount: 0,
    assessmentsThisMonthCount: 0
  });
  readonly employees = signal<Employee[]>([]);
  readonly loading = signal(false);

  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly pageIndex = signal(0);

  // Filter bindings
  searchQuery = '';
  selectedDept = '';

  filteredEmployees = signal<Employee[]>([]);

  ngOnInit() {
    this.loadStats();
    this.loadEmployees();
  }

  loadStats() {
    this.employeeService.getDashboardStats().subscribe({
      next: (res) => this.stats.set(res),
      error: () => {}
    });
  }

  loadEmployees() {
    this.loading.set(true);
    this.employeeService.getEmployees(this.selectedDept, this.pageIndex(), 10).subscribe({
      next: (res) => {
        this.employees.set(res.content);
        this.totalElements.set(res.totalElements);
        this.totalPages.set(res.totalPages);
        this.applyFilter();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  applyFilter() {
    const q = this.searchQuery.toLowerCase().trim();
    if (q === '') {
      this.filteredEmployees.set(this.employees());
    } else {
      this.filteredEmployees.set(
        this.employees().filter(e => e.name.toLowerCase().includes(q))
      );
    }
  }

  onSearchChange() {
    this.applyFilter();
  }

  prevPage() {
    if (this.pageIndex() > 0) {
      this.pageIndex.update(i => i - 1);
      this.loadEmployees();
    }
  }

  nextPage() {
    if (this.pageIndex() < this.totalPages() - 1) {
      this.pageIndex.update(i => i + 1);
      this.loadEmployees();
    }
  }

  viewDetails(id: string) {
    this.router.navigate(['/employees', id]);
  }

  canAddEmployee(): boolean {
    const role = this.authService.role();
    return role === 'ADMIN' || role === 'HR_MANAGER';
  }

  onAddEmployeeStub() {
    alert("Stub: Employee management features are reserved. Under our build order, Milestone 1 concentrates on skill profiles.");
  }

  deleteEmployee(id: string) {
    if (confirm('Are you sure you want to delete this employee? This will also remove their credentials and access.')) {
      this.employeeService.deleteEmployee(id).subscribe({
        next: () => {
          alert('Employee deleted successfully.');
          this.loadEmployees();
          this.loadStats();
        },
        error: () => {
          alert('Failed to delete employee. Please try again.');
        }
      });
    }
  }
}
