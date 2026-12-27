import { Component } from '@angular/core';
import { ToastService } from './toast.service';
import { DEMO_MODE } from './api.config';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'laptopProjectFrontEnd3';
  demoMode = DEMO_MODE;
  constructor(public toast: ToastService) {}
}
