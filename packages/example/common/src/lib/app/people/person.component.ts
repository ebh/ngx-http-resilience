import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { PersonComponentService } from './person.component.service';

@Component({
  selector: 'nhr-person',
  template: `
    <div class="p-2 border-2 rounded-lg border-neutral-content  h-full">
      @if (person$ | async; as person) {
      <h1 class="w-full overflow-ellipsis truncate text-lg">
        {{ person.firstName }} {{ person.lastName }}
      </h1>
      <p class="w-full">{{ person.dateOfBirth | date : 'shortDate' }}</p>
      <p class="w-full">{{ person.country }}</p>
      } @else {
      <div class="h-full flex items-center justify-center">
        <span class="loading loading-dots loading-sm"></span>
      </div>
      }
    </div>
  `,
  imports: [AsyncPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [PersonComponentService],
})
export class PersonComponent {
  @Input() public set id(value: string) {
    this.componentService.id = value;
  }

  protected readonly person$ = this.componentService.observePerson();

  constructor(private readonly componentService: PersonComponentService) {}
}
