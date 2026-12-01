import { SimpleTableVanilla } from "simple-table-core";
import {rows} from "./_data.js";
new SimpleTableVanilla(document.getElementById("r"),{columns:[{accessor:"name",label:"Product",width:"1fr",isSortable:true,filterable:true},{accessor:"price",label:"Price",width:100,type:"number",isSortable:true},{accessor:"qty",label:"Qty",width:80,type:"number"}],rows,height:400,shouldPaginate:true,rowsPerPage:10,columnResizing:true});
