import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { API_URL, DEMO_MODE } from './api.config';

const PHOTOS = [
  'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&auto=format&fit=crop'
];

const DEFAULT_LAPTOPS = [
  { id: 1, brand: 'Lenovo', model: 'IdeaPad Slim 5 - 14 inch', price: 64990, description: 'Slim and light laptop for work and study. Sample product for demo.', image: PHOTOS[0] },
  { id: 2, brand: 'ASUS', model: 'TUF Gaming F15', price: 89990, description: 'Gaming laptop built for smooth play. Sample product for demo.', image: PHOTOS[1] },
  { id: 3, brand: 'Apple', model: 'MacBook Air - M3 Chip', price: 114900, description: 'Thin and light laptop for creators and professionals. Sample product for demo.', image: PHOTOS[2] },
  { id: 4, brand: 'HP', model: 'Pavilion Plus - 14 inch', price: 78490, description: 'Everyday laptop with a sharp display. Sample product for demo.', image: PHOTOS[3] },
  { id: 5, brand: 'Dell', model: 'Inspiron 15', price: 54990, description: 'Reliable laptop for office and home use. Sample product for demo.', image: PHOTOS[3] },
  { id: 6, brand: 'Acer', model: 'Aspire 7', price: 58490, description: 'Good all-round laptop for students. Sample product for demo.', image: PHOTOS[0] }
];

const KEY = 'demoLaptops';

/**
 * Answers API calls with sample data when the app runs in demo mode
 * (hosted without a backend). It never runs on localhost or once a real backend URL is set.
 */
@Injectable()
export class DemoInterceptor implements HttpInterceptor {
  private laptops: any[] = this.load();

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!DEMO_MODE || !req.url.startsWith(API_URL)) {
      return next.handle(req);
    }

    const path = req.url.substring(API_URL.length).split('?')[0].replace(/\/+$/, '');
    const parts = path.split('/').filter(Boolean); // ['api', 'laptops', '3']
    const method = req.method;
    const body = req.body || {};
    const id = parts[2] ? Number(parts[2]) : NaN;

    let result: any = [];

    if (parts[1] === 'laptops') {
      if (method === 'GET' && isNaN(id)) { result = this.laptops; }
      else if (method === 'GET') {
        const found = this.laptops.find((l) => l.id === id);
        if (!found) { return this.notFound(req); }
        result = found;
      } else if (method === 'POST') {
        const item = { ...body, id: Math.max(0, ...this.laptops.map((l) => l.id)) + 1 };
        this.laptops = [...this.laptops, item];
        this.save();
        result = item;
      } else if (method === 'PUT') {
        this.laptops = this.laptops.map((l) => (l.id === id ? { ...l, ...body, id } : l));
        this.save();
        result = body;
      } else if (method === 'DELETE') {
        this.laptops = this.laptops.filter((l) => l.id !== id);
        this.save();
        result = {};
      }
    } else if (parts[1] === 'images') {
      if (method === 'GET' && !isNaN(id)) {
        const l = this.laptops.find((x) => x.id === id);
        result = l
          ? { id, image1: l.image, image2: PHOTOS[id % 4], image3: PHOTOS[(id + 1) % 4], image4: '', image5: '' }
          : { id };
      } else if (method === 'GET') { result = []; }
      else { result = body; }
    } else if (parts[1] === 'users' && parts[2] === 'login') {
      result = { token: 'demo-token', username: body.username };
    } else if (parts[1] === 'admins' && method === 'POST') {
      result = { token: 'demo-admin-token', username: body.username };
    } else if (method === 'GET') {
      result = []; // orders, users, carts: nothing is stored in demo mode
    } else if (method === 'DELETE') {
      result = {};
    } else {
      result = { ...body, id: Date.now() }; // register, orders, delivery details: echo back
    }

    return of(new HttpResponse({ status: 200, body: result })).pipe(delay(250));
  }

  private notFound(req: HttpRequest<any>): Observable<never> {
    return throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }));
  }

  private load(): any[] {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) { return JSON.parse(saved); }
    } catch { /* ignore */ }
    return DEFAULT_LAPTOPS.map((l) => ({ ...l }));
  }

  private save(): void {
    try { sessionStorage.setItem(KEY, JSON.stringify(this.laptops)); } catch { /* ignore */ }
  }
}
