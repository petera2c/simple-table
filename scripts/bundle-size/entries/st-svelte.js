import { mountSimpleTable } from "@simple-table/svelte"; import {rows} from "./_data.js";
mountSimpleTable({target:document.getElementById("r"),props:{columns:[{accessor:"name",label:"Product",width:"1fr",isSortable:true},{accessor:"price",label:"Price",width:100,type:"number"}],rows,height:400}});
