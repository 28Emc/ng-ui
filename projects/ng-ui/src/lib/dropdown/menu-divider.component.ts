import { Component } from '@angular/core';
import { DividerComponent } from '../divider/divider.component';

@Component({
  selector: 'ui-menu-divider',
  standalone: true,
  imports: [DividerComponent],
  template: ` <ui-divider class="my-1.5" /> `,
})
export class MenuDividerComponent {}
