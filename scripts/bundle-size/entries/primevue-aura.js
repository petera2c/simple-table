import { createApp, h } from "vue"; import {rows} from "./_data.js";
import PrimeVue from "primevue/config"; import Aura from "@primeuix/themes/aura"; import DataTable from "primevue/datatable"; import Column from "primevue/column";
createApp({render:()=>h(DataTable,{value:rows,paginator:true,rows:10},()=>[h(Column,{field:"name",header:"Product",sortable:true}),h(Column,{field:"price",header:"Price"})])}).use(PrimeVue,{theme:{preset:Aura}}).mount("#r");
