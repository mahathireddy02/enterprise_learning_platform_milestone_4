import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationContainerComponent } from './shared/notification-container/notification-container';
import { ConfirmationModalComponent } from './shared/confirmation-modal/confirmation-modal';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    NotificationContainerComponent,
    ConfirmationModalComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('skillsphere-app');
}
