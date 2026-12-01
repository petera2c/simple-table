import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { MaterialReactTable, useMaterialReactTable } from "material-react-table";
function T(){const table=useMaterialReactTable({columns:[{accessorKey:"name",header:"Product"},{accessorKey:"price",header:"Price"}],data:rows});return <MaterialReactTable table={table}/>}
createRoot(document.getElementById("r")).render(<T/>);
