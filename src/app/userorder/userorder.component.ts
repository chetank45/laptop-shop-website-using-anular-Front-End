import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastService } from '../toast.service';
import { API_URL } from '../api.config';

@Component({
  selector: 'app-userorder',
  templateUrl: './userorder.component.html',
  styleUrls: ['./userorder.component.css']
})
export class UserorderComponent {
  saving = false;
  errorMsg = '';

  form = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    contact: new FormControl('', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]),
    address: new FormControl('', [Validators.required, Validators.minLength(10)]),
    product: new FormControl('', [Validators.required]),
    items: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(10)])
  });

  constructor(private router: Router, private http: HttpClient, private toast: ToastService) {}

  c(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  submit(): void {
    this.errorMsg = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body = {
      username: (v.username || '').trim(),
      email: (v.email || '').trim(),
      contact: Number(v.contact),
      address: (v.address || '').trim(),
      product: (v.product || '').trim(),
      items: Number(v.items)
    };
    this.saving = true;
    this.http.post(`${API_URL}/api/userorders`, body).subscribe({
      next: () => {
        this.saving = false;
        this.toast.show('Delivery details saved');
        this.router.navigate(['/products']);
      },
      error: () => {
        this.saving = false;
        this.errorMsg = 'Could not save your details. Please try again.';
      }
    });
  }
}
