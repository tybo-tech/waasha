import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Bell } from 'lucide-angular';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, CommonModule, LucideAngularModule],
  templateUrl: './nav.html',
  styleUrl: './nav.scss',
})
export class Nav {
  readonly Bell = Bell;
}
