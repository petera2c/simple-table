import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { DataGrid } from "react-data-grid";
createRoot(document.getElementById("r")).render(<DataGrid columns={[{key:"name",name:"Product"},{key:"price",name:"Price"}]} rows={rows}/>);
