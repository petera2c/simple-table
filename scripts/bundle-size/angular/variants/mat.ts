import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
@Component({ imports: [MatTableModule, MatSortModule, MatPaginatorModule], selector: 'app-root',
  template: `<table mat-table [dataSource]="ds" matSort><ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef mat-sort-header>Product</th><td mat-cell *matCellDef="let r">{{r.name}}</td></ng-container><ng-container matColumnDef="price"><th mat-header-cell *matHeaderCellDef mat-sort-header>Price</th><td mat-cell *matCellDef="let r">{{r.price}}</td></ng-container><tr mat-header-row *matHeaderRowDef="cols"></tr><tr mat-row *matRowDef="let row; columns: cols"></tr></table><mat-paginator [pageSize]="10"></mat-paginator>` })
export class App implements AfterViewInit { cols=['name','price']; ds = new MatTableDataSource([{ id: 1, name: 'Laptop', price: 999 }]); @ViewChild(MatSort) sort!: MatSort; @ViewChild(MatPaginator) pag!: MatPaginator; ngAfterViewInit(){ this.ds.sort=this.sort; this.ds.paginator=this.pag; } }
