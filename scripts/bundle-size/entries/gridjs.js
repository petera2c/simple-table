import {rows} from "./_data.js"; import { Grid } from "gridjs";
new Grid({columns:["Product","Price"],data:rows.map(r=>[r.name,r.price]),sort:true,search:true,pagination:{limit:10}}).render(document.getElementById("r"));
