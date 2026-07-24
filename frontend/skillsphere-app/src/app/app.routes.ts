import { Routes } from '@angular/router';
import { LoginComponent } from './features/skills/login/login';
import { EmployeeListComponent } from './features/skills/employee-list/employee-list';
import { EmployeeDetailComponent } from './features/skills/employee-detail/employee-detail';
import { LearningDashboardComponent } from './features/learning/learning-dashboard/learning-dashboard';
import { CourseListComponent } from './features/learning/course-list/course-list';
import { LearningPathListComponent } from './features/learning/learning-path-list/learning-path-list';
import { DashboardComponent } from './features/skills/dashboard/dashboard';
import { ProfileComponent } from './features/skills/profile/profile';
import { SkillsListComponent } from './features/skills/skills-list/skills-list';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'employees', component: EmployeeListComponent, canActivate: [authGuard] },
  { path: 'employees/:id', component: EmployeeDetailComponent, canActivate: [authGuard] },
  { path: 'skills', component: SkillsListComponent, canActivate: [authGuard] },
  
  // Learning Module Routes
  { path: 'learning', redirectTo: '/learning/dashboard', pathMatch: 'full' },
  { path: 'learning/dashboard', component: LearningDashboardComponent, canActivate: [authGuard] },
  { path: 'learning/courses', component: CourseListComponent, canActivate: [authGuard] },
  { path: 'learning/paths', component: LearningPathListComponent, canActivate: [authGuard] },
  
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' }
];
