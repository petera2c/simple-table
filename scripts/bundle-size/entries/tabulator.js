import {rows} from "./_data.js";
import { TabulatorFull } from "tabulator-tables";
new TabulatorFull("#r",{data:rows,columns:[{field:"name",title:"Product",headerFilter:true},{field:"price",title:"Price"}],pagination:true,height:400});
