import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowLeft } from 'lucide-angular';
import { LoginComponent } from '../../components/login.component';
import { SignupComponent } from '../../components/signup.component';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, LoginComponent, SignupComponent],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly ArrowLeft = ArrowLeft;

  activeTab: 'login' | 'signup' = 'login';

  ngOnInit() {
    const path = this.route.snapshot.url[0]?.path;
    this.activeTab = path === 'signup' ? 'signup' : 'login';
  }

  setTab(tab: 'login' | 'signup') {
    this.activeTab = tab;
    this.router.navigate(['/' + tab], { replaceUrl: true });
  }
}
