import { Component } from '@angular/core';
import { SimpleTableComponent } from '@simple-table/angular';
@Component({ imports: [SimpleTableComponent], selector: 'app-root',
  template: `<simple-table [rows]="rows" [columns]="headers" [height]="400" [enablePagination]="true" [rowsPerPage]="10" [columnResizing]="true"></simple-table>` })
export class App { rows = [{ id: 1, name: 'Laptop', price: 999 }]; headers: any[] = [{accessor:'name',label:'Product',width:'1fr',isSortable:true,filterable:true},{accessor:'price',label:'Price',width:100,type:'number',isSortable:true}]; }
