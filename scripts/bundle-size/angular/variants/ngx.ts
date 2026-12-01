import { Component } from '@angular/core';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
@Component({ imports: [NgxDatatableModule], selector: 'app-root',
  template: `<ngx-datatable [rows]="rows" [columns]="cols" [scrollbarV]="true" [rowHeight]="40" [headerHeight]="40" style="height:400px" [limit]="10"></ngx-datatable>` })
export class App { rows = [{ id: 1, name: 'Laptop', price: 999 }]; cols = [{prop:'name'},{prop:'price'}]; }
