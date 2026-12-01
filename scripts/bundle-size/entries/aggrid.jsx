import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);
createRoot(document.getElementById("r")).render(<div style={{height:400}}><AgGridReact rowData={rows} columnDefs={[{field:"name",filter:true},{field:"price"},{field:"qty"}]} pagination paginationPageSize={10}/></div>);
