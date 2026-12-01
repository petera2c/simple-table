import { createApp, h } from "vue"; import {rows} from "./_data.js";
import { createVuetify } from "vuetify"; import { VDataTable } from "vuetify/components/VDataTable";
createApp({render:()=>h(VDataTable,{items:rows,headers:[{title:"Product",key:"name",sortable:true},{title:"Price",key:"price"}],itemsPerPage:10})}).use(createVuetify()).mount("#r");
