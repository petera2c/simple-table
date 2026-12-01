import { Component } from '@angular/core';
@Component({ selector: 'app-root', template: `<p>{{rows.length}}</p>` })
export class App { rows = [{ id: 1, name: 'Laptop', price: 999 }]; }
