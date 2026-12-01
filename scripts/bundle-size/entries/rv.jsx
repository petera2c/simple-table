import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { Table, Column } from "react-virtualized";
createRoot(document.getElementById("r")).render(<Table width={600} height={400} headerHeight={32} rowHeight={32} rowCount={rows.length} rowGetter={({index})=>rows[index]}><Column label="Product" dataKey="name" width={300}/><Column label="Price" dataKey="price" width={300}/></Table>);
