import { createApp, h } from "vue"; import {rows} from "./_data.js";
import { NDataTable } from "naive-ui";
createApp({render:()=>h(NDataTable,{data:rows,columns:[{title:"Product",key:"name",sorter:"default"},{title:"Price",key:"price"}],pagination:{pageSize:10},virtualScroll:true,maxHeight:400})}).mount("#r");
