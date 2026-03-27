import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginComponent } from '../../components/login.component';
import { SignupComponent } from '../../components/signup.component';
import { Nav } from '../../../shared/components/nav/nav';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, LoginComponent, SignupComponent, Nav],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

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
