// login.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserauthService } from '../userauth.service';
import { DEMO_MODE } from '../api.config';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';

/** Rejects values that contain only spaces. */
function notBlank(control: AbstractControl): ValidationErrors | null {
  const value = (control.value ?? '') as string;
  return value.length > 0 && value.trim().length === 0 ? { blank: true } : null;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  showPassword = false;
  capsOn = false;
  loading = false;
  showHelp = false;
  demoMode = DEMO_MODE;
  errorMsg = '';

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required, notBlank]),
    password: new FormControl('', [Validators.required]),
    remember: new FormControl(true)
  });

  constructor(private router: Router, private auth: UserauthService) {}

  get usernameCtrl(): FormControl { return this.loginForm.get('username') as FormControl; }
  get passwordCtrl(): FormControl { return this.loginForm.get('password') as FormControl; }

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/header']);
      return;
    }
    // Pre-fill the username if the user chose "Remember my username" last time.
    const saved = localStorage.getItem('rememberedUsername');
    if (saved) {
      this.loginForm.patchValue({ username: saved });
    }
  }

  guide(): void {
    this.showHelp = !this.showHelp;
  }

  checkCaps(event: KeyboardEvent): void {
    this.capsOn = !!event.getModifierState && event.getModifierState('CapsLock');
  }

  navigateToRegistration(): void {
    this.router.navigate(['/registration']);
  }

  userLogin(): void {
    this.errorMsg = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const username = (this.usernameCtrl.value as string).trim();
    const password = this.passwordCtrl.value as string;
    this.loading = true;

    this.auth.login({ username, password }).subscribe({
      next: () => {
        if (this.loginForm.value.remember) {
          localStorage.setItem('rememberedUsername', username);
        } else {
          localStorage.removeItem('rememberedUsername');
        }
        this.loading = false;
        this.router.navigate(['/header']);
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Invalid username or password. Please try again.';
      }
    });
  }
}
