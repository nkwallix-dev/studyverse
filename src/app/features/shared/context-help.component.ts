import { Component, input } from '@angular/core';

@Component({
  selector: 'app-context-help',
  standalone: true,
  template: `
    <details class="ux-help">
      <summary><span aria-hidden="true">ⓘ</span> {{ label() }}</summary>
      <div class="ux-help-content"><ng-content /></div>
    </details>
  `,
})
export class ContextHelpComponent {
  readonly label = input.required<string>();
}
