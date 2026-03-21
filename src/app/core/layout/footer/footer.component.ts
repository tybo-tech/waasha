import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer-dark">
      <div class="container" style="padding:4rem 1.5rem 3rem;display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:2rem">
        <div>
          <h3 style="font-size:3rem;font-weight:800;line-height:1;margin-bottom:1.2rem;color:#fff">Waasha</h3>
          <p style="color:rgba(255,255,255,0.68);max-width:360px;font-size:1.05rem">
            Connecting you with the best local service providers. Beauty &amp; care, on demand.
          </p>
        </div>

        <div>
          <p class="footer-col-title">Categories</p>
          <div class="footer-links">
            <a routerLink="/search" [queryParams]="{ category: 'barbers' }">Barbers</a>
            <a routerLink="/search" [queryParams]="{ category: 'hair_salons' }">Hair Salons</a>
            <a routerLink="/search" [queryParams]="{ category: 'nail_technicians' }">Nail Technicians</a>
            <a routerLink="/search" [queryParams]="{ category: 'beauty_services' }">Beauty Services</a>
            <a routerLink="/search" [queryParams]="{ category: 'car_wash' }">Car Wash</a>
          </div>
        </div>

        <div>
          <p class="footer-col-title">Company</p>
          <div class="footer-links">
            <a routerLink="/">About Us</a>
            <a routerLink="/">Careers</a>
            <a routerLink="/">Blog</a>
            <a routerLink="/">Contact</a>
            <a routerLink="/become-provider">Become a Provider</a>
          </div>
        </div>

        <div>
          <p class="footer-col-title">Support</p>
          <div class="footer-links">
            <a routerLink="/">Help Center</a>
            <a routerLink="/">Privacy Policy</a>
            <a routerLink="/">Terms of Service</a>
          </div>
        </div>
      </div>

      <div class="container" style="padding:0 1.5rem 2.5rem">
        <div style="height:1px;background:rgba(255,255,255,0.14);margin-bottom:2rem"></div>
        <p style="text-align:center;color:rgba(255,255,255,0.65);font-size:1.05rem">© 2026 Waasha. All rights reserved.</p>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
