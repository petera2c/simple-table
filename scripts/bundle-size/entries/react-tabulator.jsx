import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { ReactTabulator } from "react-tabulator";
createRoot(document.getElementById("r")).render(<ReactTabulator data={rows} columns={[{field:"name",title:"Product"},{field:"price",title:"Price"}]}/>);
