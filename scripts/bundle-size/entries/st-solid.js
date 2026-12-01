import { render, createComponent } from "solid-js/web"; import {rows} from "./_data.js";
import { SimpleTable } from "@simple-table/solid";
const columns=[{accessor:"name",label:"Product",width:"1fr",isSortable:true},{accessor:"price",label:"Price",width:100,type:"number"}];
render(()=>createComponent(SimpleTable,{columns,rows,height:400}), document.getElementById("r"));
