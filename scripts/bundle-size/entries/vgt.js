import { createApp, h } from "vue"; import {rows} from "./_data.js";
import { VueGoodTable } from "vue-good-table-next";
createApp({render:()=>h(VueGoodTable,{rows,columns:[{label:"Product",field:"name"},{label:"Price",field:"price",type:"number"}],paginationOptions:{enabled:true}})}).mount("#r");
