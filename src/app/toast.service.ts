import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  message = '';
  type: 'success' | 'error' = 'success';
  private timer: any;

  show(message: string, type: 'success' | 'error' = 'success', ms = 2800): void {
    this.message = message;
    this.type = type;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.message = ''), ms);
  }
}
