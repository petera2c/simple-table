import {rows} from "./_data.js";
import { createGrid, ModuleRegistry, AllCommunityModule } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);
createGrid(document.getElementById("r"),{rowData:rows,columnDefs:[{field:"name",filter:true},{field:"price"},{field:"qty"}],pagination:true});
