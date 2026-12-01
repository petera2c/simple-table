import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';
@Component({
  imports: [TableModule],
  selector: 'app-root',
  template: `<p-table [value]="rows" [paginator]="true" [rows]="10" [scrollable]="true" scrollHeight="400px" [virtualScroll]="true" [virtualScrollItemSize]="40" [resizableColumns]="true">
    <ng-template #header><tr><th pSortableColumn="name">Product <p-sort-icon field="name"/> <p-column-filter type="text" field="name" display="menu"/></th><th pSortableColumn="price">Price <p-sort-icon field="price"/></th></tr></ng-template>
    <ng-template #body let-r><tr><td>{{r.name}}</td><td>{{r.price}}</td></tr></ng-template>
  </p-table>`,
})
export class App { rows = [{ id: 1, name: 'Laptop', price: 999 }]; }
