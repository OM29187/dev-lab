# Components, data binding and services

Angular apps are trees of **components**. Data flows **down** through inputs and **up** through events. Shared logic and HTTP calls live in **services**.

## A component = class + template + styles

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',            // used as <app-counter> in other templates
  standalone: true,
  template: `
    <h3>{{ title }}</h3>
    <p>Count: {{ count() }}</p>
    <button (click)="increment()" [disabled]="count() >= 5">+1</button>
  `,
})
export class CounterComponent {
  title = 'My counter';
  count = signal(0);

  increment() {
    this.count.update(c => c + 1);
  }
}
```

## The four kinds of data binding

| Syntax | Direction | Example |
|---|---|---|
| `{{ value }}` | class → view (interpolation) | `<p>{{ user.name }}</p>` |
| `[property]="expr"` | class → view (property binding) | `<img [src]="photoUrl">`, `[disabled]="isSaving"` |
| `(event)="handler()"` | view → class (event binding) | `<button (click)="save()">` |
| `[(ngModel)]="field"` | both ways | `<input [(ngModel)]="search">` (needs `FormsModule`) |

> **Remember:** `[(x)]` is "banana in a box". It's shorthand for `[x]="value"` plus `(xChange)="value = $event"`.

## Parent ↔ child communication

```ts
// child
export class EmployeeCardComponent {
  @Input() employee!: Employee;                 // data IN from the parent
  @Output() remove = new EventEmitter<number>(); // events OUT to the parent

  onRemove() { this.remove.emit(this.employee.id); }
}
```

```html
<!-- parent template -->
<app-employee-card
  *ngFor="let e of employees"
  [employee]="e"
  (remove)="deleteEmployee($event)">
</app-employee-card>
```

Newer Angular (17+) also has signal inputs (`employee = input.required<Employee>()`) and the built-in control flow `@for (e of employees; track e.id) { ... }`.

## Services and dependency injection

Components should only handle **display**. Put HTTP calls and shared state in services:

```ts
@Injectable({ providedIn: 'root' })        // one shared instance (singleton) for the whole app
export class EmployeeService {
  private http = inject(HttpClient);

  getAll(): Observable<Employee[]> {
    return this.http.get<Employee[]>('/api/employees');
  }
}
```

```ts
export class EmployeeListComponent implements OnInit {
  private service = inject(EmployeeService);   // or constructor(private service: EmployeeService)
  employees: Employee[] = [];

  ngOnInit() {
    this.service.getAll().subscribe(list => this.employees = list);
  }
}
```

It's the same idea as Spring's DI: the component **asks** for the service, and Angular's injector provides it.

> **Warning:** `HttpClient` returns a **cold Observable**: nothing is sent until someone subscribes. If you never `subscribe` (or use the `async` pipe), the request never happens.

## Lifecycle hooks you should know

| Hook | When | Use for |
|---|---|---|
| `constructor` | Class created | Injecting dependencies only |
| `ngOnChanges` | An `@Input` changed | Reacting to new input values |
| `ngOnInit` | Once, after the first inputs are set | Loading data |
| `ngOnDestroy` | Before removal | Unsubscribing, clearing timers |

> **Interview:** "Why load data in `ngOnInit` and not the constructor?" `@Input` values aren't set yet in the constructor. Keep the constructor for DI, and start work in `ngOnInit`.
