import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import MUIDataTable from "mui-datatables";
createRoot(document.getElementById("r")).render(<MUIDataTable title="T" data={rows.map(r=>[r.name,r.price])} columns={["Product","Price"]}/>);
