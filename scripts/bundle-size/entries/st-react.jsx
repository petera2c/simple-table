import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { SimpleTable } from "@simple-table/react";
const columns=[{accessor:"name",label:"Product",width:"1fr",isSortable:true,filterable:true},{accessor:"price",label:"Price",width:100,type:"number",isSortable:true},{accessor:"qty",label:"Qty",width:80,type:"number"}];
createRoot(document.getElementById("r")).render(<SimpleTable columns={columns} rows={rows} height={400} shouldPaginate rowsPerPage={10} columnResizing/>);
