# LaptopStore - Angular Frontend

A laptop e-commerce web app: browse laptops, search and filter by brand, view details, add to cart and place orders with cash on delivery or online payment (Razorpay test mode).

**Live demo:** https://chetank45.github.io/laptop-shop-website-using-anular-Front-End/

> The live demo runs in **demo mode** with sample data and no server (sign in with any username and password; orders are not saved). Run it locally with the Spring Boot backend for the full version.
**Backend repo:** https://github.com/chetank45/laptop-shop-website-using-springBoot

## Features
- User registration and login with form validation, show/hide password and remembered username
- Product search, brand filter and pagination
- Product details with image gallery
- Checkout dialog with delivery details (name, mobile, email, address) and validation
- Cash on delivery or online payment, with an animated order confirmation
- Cart, admin login and dashboard to add, edit and delete products

## Tech stack
Angular 16, TypeScript, Bootstrap 5, RxJS, Reactive Forms, Razorpay checkout (test mode)

## Run locally
```bash
npm install
npm start          # http://localhost:4200
```
Start the Spring Boot backend first (port 8080). The API address is set in `src/app/api.config.ts`.

## Build
```bash
npm run build      # output goes to the docs/ folder
```
