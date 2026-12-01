import { createApp, h } from "vue"; import {rows} from "./_data.js";
import { SimpleTable } from "@simple-table/vue";
const columns=[{accessor:"name",label:"Product",width:"1fr",isSortable:true,filterable:true},{accessor:"price",label:"Price",width:100,type:"number",isSortable:true}];
createApp({render:()=>h(SimpleTable,{columns,rows,height:400})}).mount("#r");
