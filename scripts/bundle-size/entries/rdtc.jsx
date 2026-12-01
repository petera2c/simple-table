import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import DataTable from "react-data-table-component";
createRoot(document.getElementById("r")).render(<DataTable columns={[{name:"Product",selector:r=>r.name,sortable:true},{name:"Price",selector:r=>r.price}]} data={rows} pagination/>);
