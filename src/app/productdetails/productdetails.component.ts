import { Component, HostListener, NgZone, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ServicesService } from '../services.service';
import { LaptopService } from '../laptop.service';
import { OrderService } from '../order.service';
import { ImagesService } from '../images.service';
import { Laptop } from '../laptop';
import { Images } from '../images';
import { ToastService } from '../toast.service';
import { API_URL } from '../api.config';

declare var Razorpay: any;

type PayMode = 'cod' | 'online';

@Component({
  selector: 'app-productdetails',
  templateUrl: './productdetails.component.html',
  styleUrls: ['./productdetails.component.css']
})
export class ProductdetailsComponent implements OnInit, OnDestroy {
  laptop: any;
  images: Images = new Images();

  checkoutOpen = false;
  submitting = false;
  success = false;
  errorMsg = '';
  lastOrder: { name: string; mode: PayMode; total: number; qty: number } | null = null;

  form = new FormGroup({
    payment: new FormControl<PayMode>('cod', { nonNullable: true }),
    fullName: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]),
    address: new FormControl('', [Validators.required, Validators.minLength(10)]),
    items: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(10)])
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private zone: NgZone,
    private servicesService: ServicesService,
    private laptopService: LaptopService,
    private orderService: OrderService,
    private imagesService: ImagesService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.laptopService.getProductById(id).subscribe(
        (product: Laptop) => (this.laptop = product),
        () => this.toast.show('Could not load this product.', 'error')
      );
      this.imagesService.getImagesById(id).subscribe(
        (images: Images) => (this.images = images || new Images()),
        () => (this.images = new Images())
      );
    });
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  c(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  get qty(): number {
    return Number(this.form.value.items) || 1;
  }

  get total(): number {
    return (this.laptop?.price || 0) * this.qty;
  }

  get gallery(): string[] {
    const i: any = this.images || {};
    return [i.image1, i.image2, i.image3, i.image4, i.image5].filter((x) => !!x);
  }

  addToCart(): void {
    this.servicesService.addToCart(this.laptop);
    this.toast.show('Added to cart');
    setTimeout(() => this.router.navigate(['/cart']), 700);
  }

  openCheckout(mode: PayMode): void {
    this.errorMsg = '';
    this.form.patchValue({ payment: mode });
    this.checkoutOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeCheckout(): void {
    if (this.submitting) { return; }
    this.checkoutOpen = false;
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.checkoutOpen) { this.closeCheckout(); }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMsg = '';
    this.submitting = true;

    const v = this.form.getRawValue();
    const order = {
      username: (v.fullName || '').trim(),
      email: (v.email || '').trim(),
      contact: Number(v.phone),
      address: (v.address || '').trim(),
      product: `${this.laptop.brand} ${this.laptop.model}`,
      items: this.qty
    };

    if (v.payment === 'online') {
      this.payOnline(order);
    } else {
      this.saveOrder(order, 'cod');
    }
  }

  /** Opens Razorpay (test mode key). The order is saved only after payment succeeds. */
  private payOnline(order: any): void {
    if (typeof Razorpay === 'undefined') {
      this.submitting = false;
      this.errorMsg = 'Online payment is not available right now. Please choose Cash on delivery.';
      return;
    }
    const options = {
      key: 'rzp_test_YBTAR1o5KgDyxW',
      amount: Math.round(this.total * 100),
      currency: 'INR',
      name: 'LaptopStore',
      description: `${order.product} x ${order.items}`,
      prefill: { name: order.username, email: order.email, contact: String(order.contact) },
      theme: { color: '#5b5ce2' },
      handler: () => this.zone.run(() => this.saveOrder(order, 'online')),
      modal: { ondismiss: () => this.zone.run(() => (this.submitting = false)) }
    };
    try {
      new Razorpay(options).open();
    } catch {
      this.submitting = false;
      this.errorMsg = 'Could not open the payment window. Please try again.';
    }
  }

  private saveOrder(order: any, mode: PayMode): void {
    forkJoin([
      this.http.post(`${API_URL}/api/userorders`, order),
      this.orderService.addOrder1(this.laptop)
    ]).subscribe({
      next: () => {
        this.submitting = false;
        this.lastOrder = { name: order.username, mode, total: this.total, qty: order.items };
        this.checkoutOpen = false;
        document.body.style.overflow = '';
        this.success = true;
      },
      error: () => {
        this.submitting = false;
        this.errorMsg = 'We could not place your order. Please check your connection and try again.';
      }
    });
  }

  continueShopping(): void {
    this.success = false;
    this.router.navigate(['/products']);
  }
}
