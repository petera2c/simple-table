import { createApp, h } from "vue"; import {rows} from "./_data.js";
import { ElTable, ElTableColumn } from "element-plus/es/components/table/index.mjs";
createApp({render:()=>h(ElTable,{data:rows,height:400},()=>[h(ElTableColumn,{prop:"name",label:"Product",sortable:true}),h(ElTableColumn,{prop:"price",label:"Price"})])}).mount("#r");
