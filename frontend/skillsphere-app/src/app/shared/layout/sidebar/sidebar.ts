import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <svg class="brand-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
          <path d="M2 17l10 5 10-5"></path>
          <path d="M2 12l10 5 10-5"></path>
        </svg>
        <span class="brand-text">SkillSphere</span>
      </div>
      
      <nav class="sidebar-nav">
        <a class="nav-item" routerLink="/dashboard" routerLinkActive="active">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
          <span class="nav-label">Dashboard</span>
        </a>
        
        <a class="nav-item" routerLink="/employees" routerLinkActive="active">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          <span class="nav-label">Employees</span>
        </a>
        
        <a class="nav-item" [routerLink]="authService.role() === 'ADMIN' ? '/learning/courses' : '/learning/dashboard'" routerLinkActive="active">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
          <span class="nav-label">Learning</span>
        </a>
        
        @if (authService.role() === 'ADMIN') {
          <a class="nav-item" routerLink="/skills" routerLinkActive="active">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline></svg>
            <span class="nav-label">Skills</span>
          </a>
        }
        
        @if (authService.employeeId()) {
          <a class="nav-item" routerLink="/profile" routerLinkActive="active">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            <span class="nav-label">My Profile</span>
          </a>
        }
      </nav>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      background-color: var(--bg-sidebar);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      height: 100vh;
      position: sticky;
      top: 0;
      z-index: 100;
      transition: width 0.3s ease;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 24px;
      border-bottom: 1px solid var(--border-color);
    }
    .brand-logo {
      width: 28px;
      height: 28px;
      color: var(--primary-accent);
    }
    .brand-text {
      font-family: 'Outfit', sans-serif;
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.03em;
    }
    .sidebar-nav {
      display: flex;
      flex-direction: column;
      padding: 16px 8px;
      gap: 4px;
      flex-grow: 1;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      border-radius: 8px;
      transition: all 0.3s ease;
      
      &:hover:not(.disabled) {
        background-color: var(--bg-hover);
        color: #ffffff;
        box-shadow: inset 3px 0 0 var(--primary-accent);
        transform: translateX(4px);
      }
      
      &.active {
        background-color: rgba(234, 88, 12, 0.12);
        color: var(--primary-light);
        font-weight: 600;
        border: 1px solid rgba(234, 88, 12, 0.2);
      }
      
      &.disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
    }
    .nav-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    
    @media (max-width: 768px) {
      .sidebar {
        width: 100%;
        height: 60px;
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        top: auto;
        border-right: none;
        border-top: 1px solid var(--border-color);
        flex-direction: row;
        box-shadow: 0 -4px 10px rgba(0,0,0,0.3);
      }
      .sidebar-brand {
        display: none;
      }
      .sidebar-nav {
        flex-direction: row;
        width: 100%;
        padding: 0;
        justify-content: space-around;
        align-items: center;
        gap: 0;
      }
      .nav-item {
        flex-direction: column;
        gap: 2px;
        padding: 8px 4px;
        font-size: 10px;
        flex-grow: 1;
        justify-content: center;
        border-radius: 0;
        border: none !important;
        background: transparent !important;
        
        &.active {
          color: var(--primary-light);
        }
      }
      .nav-label {
        font-size: 9px;
      }
    }
  `]
})
export class SidebarComponent {
  readonly authService = inject(AuthService);
}
