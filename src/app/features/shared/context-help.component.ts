import { Component, input } from '@angular/core';

@Component({
  selector: 'app-context-help',
  standalone: true,
  template: `
    <button class="ux-help-trigger" type="button" aria-haspopup="dialog" (click)="help.showModal()">
      <span aria-hidden="true">ⓘ</span> {{ label() }}
    </button>
    <dialog #help class="ux-help-dialog" [attr.aria-label]="label()">
      <header><h2>{{ label() }}</h2><button class="ux-help-close" type="button" aria-label="Schließen" (click)="help.close()">✕</button></header>
      <div class="ux-help-content"><ng-content /></div>
    </dialog>
  `,
})
export class ContextHelpComponent {
  readonly label = input.required<string>();
}
