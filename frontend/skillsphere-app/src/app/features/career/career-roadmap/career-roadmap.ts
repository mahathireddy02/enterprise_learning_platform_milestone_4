import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CareerService, CareerPlanDetail, RoadmapStepDetail } from '../career.service';
import { AuthService } from '../../../core/auth.service';
import { SidebarComponent } from '../../../shared/layout/sidebar/sidebar';
import { HeaderComponent } from '../../../shared/layout/header/header';

@Component({
  selector: 'app-career-roadmap',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SidebarComponent,
    HeaderComponent
  ],
  template: `
    <div class="app-layout">
      <app-sidebar />
      
      <div class="content-wrapper">
        <app-header 
          title="Interactive Career Roadmap" 
          [role]="authService.role() || 'EMPLOYEE'" 
          [email]="authService.email() || ''"
          (logout)="authService.logout()"
        />
        
        <main class="main-content">
          @if (loading()) {
            <div class="loading-state">
              <div class="spinner"></div>
              <p>Generating your interactive career roadmap...</p>
            </div>
          } @else if (!planDetail()) {
            <div class="empty-state-dashed animate-fade-in" style="max-width: 600px; margin: 40px auto;">
              <svg class="empty-icon-subtle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
              </svg>
              <h3>No Career Roadmap Available</h3>
              <p class="empty-text">Initialize a career blueprint to view your interactive visual roadmap.</p>
              <a routerLink="/career/plan" class="btn btn-primary" style="margin-top: 16px;">Go to Career Blueprint</a>
            </div>
          } @else {
            <div class="roadmap-container animate-fade-in">
              <!-- Roadmap Visual Header -->
              <div class="roadmap-header">
                <div>
                  <span class="roadmap-subtitle">Career Path Tracker &bull; Target: {{ planDetail()?.plan?.targetRole }}</span>
                  <h2>Interactive Progression Roadmap</h2>
                </div>
                <div class="roadmap-progress">
                  <div class="progress-bar-container">
                    <div class="progress-bar-fill" [style.width.%]="planDetail()?.roadmap?.roadmapProgressPercent"></div>
                  </div>
                  <span class="progress-text">{{ planDetail()?.roadmap?.roadmapProgressPercent }}% Path Complete</span>
                </div>
              </div>

              <!-- Interactive Visual Roadmap Node Chain -->
              <div class="roadmap-chain-card">
                <div class="nodes-wrapper">
                  @for (step of planDetail()?.roadmap?.stepDetails; track step.roleName; let i = $index; let last = $last) {
                    <div class="node-container">
                      <!-- Node button -->
                      <button 
                        class="roadmap-node" 
                        [class.active]="selectedStep()?.roleName === step.roleName"
                        [class.completed]="step.status === 'COMPLETED'"
                        [class.in-progress]="step.status === 'IN_PROGRESS'"
                        [class.locked]="step.status === 'LOCKED'"
                        (click)="selectStep(step)"
                      >
                        <div class="node-status-indicator">
                          @if (step.status === 'COMPLETED') {
                            ✓
                          } @else if (step.status === 'IN_PROGRESS') {
                            &bull;
                          } @else {
                            🔒
                          }
                        </div>
                        <span class="node-title">{{ step.roleName }}</span>
                        <span class="node-tag" [ngClass]="'node-tag-' + step.status.toLowerCase()">
                          {{ step.status }}
                        </span>
                      </button>
                      
                      <!-- Connection line -->
                      @if (!last) {
                        <div class="connection-line" [class.completed]="step.status === 'COMPLETED' && planDetail()?.roadmap?.stepDetails?.[i+1]?.status !== 'LOCKED'"></div>
                      }
                    </div>
                  }
                </div>
              </div>

              <!-- Selected Step Details Panel -->
              @if (selectedStep()) {
                <div class="step-detail-card animate-fade-in">
                  <div class="step-detail-header">
                    <div>
                      <span class="step-tag" [ngClass]="'node-tag-' + selectedStep()?.status?.toLowerCase()">
                        Step Status: {{ selectedStep()?.status }}
                      </span>
                      <h3>Role Requirements: {{ selectedStep()?.roleName }}</h3>
                    </div>
                  </div>
                  
                  <hr class="card-divider" />
                  
                  <div class="requirements-grid">
                    <!-- Skills card -->
                    <div class="req-column">
                      <div class="column-header">
                        <span class="col-icon icon-purple">⚙</span>
                        <h4>Competency Gaps</h4>
                      </div>
                      
                      <div class="skills-list">
                        @for (skill of selectedStep()?.requiredSkills; track skill) {
                          <div class="skill-row">
                            <span class="status-dot" [ngClass]="isSkillMet(skill) ? 'dot-success' : 'dot-fail'"></span>
                            <span class="skill-name">{{ skill }}</span>
                            <span class="skill-status-lbl" [ngClass]="isSkillMet(skill) ? 'lbl-success' : 'lbl-fail'">
                              {{ isSkillMet(skill) ? 'Competent' : 'Gap' }}
                            </span>
                          </div>
                        }
                      </div>
                    </div>

                    <!-- Courses card -->
                    <div class="req-column">
                      <div class="column-header">
                        <span class="col-icon icon-orange">📚</span>
                        <h4>Curriculum Training</h4>
                      </div>
                      
                      <div class="courses-list">
                        @for (course of selectedStep()?.requiredCourses; track course) {
                          <div class="course-row">
                            <span class="status-dot" [ngClass]="isCourseCompleted(course) ? 'dot-success' : 'dot-fail'"></span>
                            <span class="course-title-text">{{ course }}</span>
                            <span class="course-status-lbl" [ngClass]="isCourseCompleted(course) ? 'lbl-success' : 'lbl-fail'">
                              {{ isCourseCompleted(course) ? 'Completed' : 'Recommended' }}
                            </span>
                          </div>
                        }
                      </div>
                    </div>

                    <!-- Certifications card -->
                    <div class="req-column">
                      <div class="column-header">
                        <span class="col-icon icon-blue">★</span>
                        <h4>Required Certifications</h4>
                      </div>
                      
                      <div class="certs-list">
                        @for (cert of selectedStep()?.requiredCertifications; track cert) {
                          <div class="cert-row">
                            <span class="status-dot" [ngClass]="isCertCompleted(cert) ? 'dot-success' : 'dot-fail'"></span>
                            <span class="cert-name-text">{{ cert }}</span>
                            <span class="cert-status-lbl" [ngClass]="isCertCompleted(cert) ? 'lbl-success' : 'lbl-fail'">
                              {{ isCertCompleted(cert) ? 'Active' : 'Missing' }}
                            </span>
                          </div>
                        }
                      </div>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .roadmap-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .roadmap-header {
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 20px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      
      h2 { font-family: 'Outfit', sans-serif; font-size: 20px; color: var(--text-primary); }
      .roadmap-subtitle { font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; margin-bottom: 2px; display: block; }
    }

    .roadmap-progress {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 250px;
    }

    .progress-bar-container {
      height: 6px;
      background-color: var(--bg-main);
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      background-color: var(--primary-accent);
      border-radius: 3px;
      transition: width 0.8s ease-in-out;
    }

    .progress-text {
      font-size: 11px;
      color: var(--text-secondary);
      font-weight: 600;
      text-align: right;
    }

    .roadmap-chain-card {
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 30px;
      overflow-x: auto;
    }

    .nodes-wrapper {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-width: 800px;
      position: relative;
      padding: 20px 0;
    }

    .node-container {
      display: flex;
      align-items: center;
      flex-grow: 1;
      
      &:last-child {
        flex-grow: 0;
      }
    }

    .roadmap-node {
      background-color: var(--bg-main);
      border: 2px solid var(--border-color);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      width: 160px;
      cursor: pointer;
      position: relative;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      
      &:hover {
        border-color: var(--primary-accent);
        transform: translateY(-4px);
        box-shadow: 0 6px 12px rgba(234, 88, 12, 0.1);
      }
      
      &.active {
        border-color: var(--primary-accent);
        background-color: rgba(234, 88, 12, 0.05);
        box-shadow: 0 0 0 2px var(--primary-accent);
      }

      &.completed {
        border-color: var(--status-success);
        .node-status-indicator { background-color: var(--status-success); color: white; }
      }

      &.in-progress {
        border-color: var(--primary-accent);
        .node-status-indicator { background-color: var(--primary-accent); color: white; }
      }

      &.locked {
        opacity: 0.5;
        .node-status-indicator { background-color: var(--border-color); color: var(--text-muted); }
      }
    }

    .node-status-indicator {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
    }

    .node-title {
      font-family: 'Outfit', sans-serif;
      font-size: 12px;
      font-weight: 700;
      color: var(--text-primary);
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }

    .node-tag {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .node-tag-completed { background-color: rgba(16, 185, 129, 0.15); color: var(--status-success); }
    .node-tag-in_progress { background-color: rgba(234, 88, 12, 0.15); color: var(--primary-accent); }
    .node-tag-locked { background-color: rgba(255,255,255,0.05); color: var(--text-muted); }

    .connection-line {
      height: 3px;
      background-color: var(--border-color);
      flex-grow: 1;
      margin: 0 10px;
      border-radius: 2px;
      
      &.completed {
        background-color: var(--status-success);
      }
    }

    .step-detail-card {
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 24px;
    }

    .step-detail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      
      h3 { font-family: 'Outfit', sans-serif; font-size: 18px; color: var(--text-primary); }
      .step-tag { font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 4px; margin-bottom: 6px; display: inline-block;}
    }

    .card-divider {
      border: none;
      border-top: 1px solid var(--border-color);
      margin: 16px 0;
    }

    .requirements-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }

    .req-column {
      background-color: var(--bg-main);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .column-header {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 10px;
      
      h4 { font-family: 'Outfit', sans-serif; font-size: 14px; color: var(--text-primary); }
      .col-icon {
        width: 28px;
        height: 28px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
      }
      .icon-purple { background-color: rgba(124, 58, 237, 0.15); color: #c084fc; }
      .icon-orange { background-color: rgba(234, 88, 12, 0.15); color: var(--primary-accent); }
      .icon-blue { background-color: rgba(2, 132, 199, 0.1); color: var(--secondary-light); }
    }

    .skills-list, .courses-list, .certs-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .skill-row, .course-row, .cert-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .dot-success { background-color: var(--status-success); box-shadow: 0 0 6px var(--status-success); }
    .dot-fail { background-color: var(--border-color); }

    .skill-name, .course-title-text, .cert-name-text {
      flex-grow: 1;
    }

    .skill-status-lbl, .course-status-lbl, .cert-status-lbl {
      font-size: 10px;
      font-weight: 700;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .lbl-success { background-color: rgba(16, 185, 129, 0.1); color: var(--status-success); }
    .lbl-fail { background-color: rgba(255,255,255,0.05); color: var(--text-muted); }

    @media (max-width: 992px) {
      .requirements-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CareerRoadmapComponent implements OnInit {
  private readonly careerService = inject(CareerService);
  readonly authService = inject(AuthService);

  readonly loading = signal(true);
  readonly planDetail = signal<CareerPlanDetail | null>(null);
  readonly selectedStep = signal<RoadmapStepDetail | null>(null);

  ngOnInit() {
    this.loadRoadmap();
  }

  loadRoadmap() {
    this.loading.set(true);
    const employeeId = this.authService.employeeId() || 'e0000000-0000-0000-0000-000000000002';
    this.careerService.getPlanByEmployee(employeeId).subscribe({
      next: (res) => {
        this.planDetail.set(res);
        // Default select the in-progress step
        const currentStep = res.roadmap.stepDetails.find(s => s.status === 'IN_PROGRESS') || res.roadmap.stepDetails[0];
        this.selectedStep.set(currentStep);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading roadmap', err);
        this.planDetail.set(null);
        this.loading.set(false);
      }
    });
  }

  selectStep(step: RoadmapStepDetail) {
    this.selectedStep.set(step);
  }

  isSkillMet(skill: string): boolean {
    const detail = this.planDetail();
    if (!detail) return false;
    // Skill is met if it's not present in the missing skills list for that step, or gap == 0 in skill gaps
    const gapObj = detail.skillGap.find(g => g.skillName.toLowerCase() === skill.toLowerCase());
    return gapObj ? gapObj.gap === 0 : true;
  }

  isCourseCompleted(course: string): boolean {
    const detail = this.planDetail();
    if (!detail) return false;
    return detail.completedCourses.some(c => c.toLowerCase() === course.toLowerCase());
  }

  isCertCompleted(cert: string): boolean {
    const detail = this.planDetail();
    if (!detail) return false;
    return detail.completedCertifications.some(c => c.toLowerCase() === cert.toLowerCase());
  }
}
