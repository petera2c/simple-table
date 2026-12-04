import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { DataGrid } from "@mui/x-data-grid";
createRoot(document.getElementById("r")).render(<DataGrid rows={rows} columns={[{field:"name",headerName:"Product"},{field:"price",headerName:"Price",type:"number"}]} pageSizeOptions={[10]} initialState={{pagination:{paginationModel:{pageSize:10}}}}/>);
