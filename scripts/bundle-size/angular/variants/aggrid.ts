import { Component } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import { ModuleRegistry, AllCommunityModule, ColDef } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({ imports: [AgGridAngular], selector: 'app-root',
  template: `<ag-grid-angular style="height:400px" [rowData]="rows" [columnDefs]="cols" [pagination]="true"></ag-grid-angular>` })
export class App { rows = [{ id: 1, name: 'Laptop', price: 999 }]; cols: ColDef[] = [{field:'name',filter:true},{field:'price'}]; }
