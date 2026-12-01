import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { Table, Column, HeaderCell, Cell } from "rsuite-table";
createRoot(document.getElementById("r")).render(<Table data={rows} height={400} virtualized><Column sortable resizable><HeaderCell>Product</HeaderCell><Cell dataKey="name"/></Column><Column><HeaderCell>Price</HeaderCell><Cell dataKey="price"/></Column></Table>);
