import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry } from "ag-grid-community";
import { AllEnterpriseModule } from "ag-grid-enterprise";
ModuleRegistry.registerModules([AllEnterpriseModule]);
createRoot(document.getElementById("r")).render(<div style={{height:400}}><AgGridReact rowData={rows} columnDefs={[{field:"name",filter:true,rowGroup:true},{field:"price",aggFunc:"sum"},{field:"qty"}]} pagination paginationPageSize={10}/></div>);
