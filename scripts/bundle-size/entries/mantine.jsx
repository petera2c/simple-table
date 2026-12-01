import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { MantineProvider } from "@mantine/core"; import { DataTable } from "mantine-datatable";
createRoot(document.getElementById("r")).render(<MantineProvider><DataTable records={rows} columns={[{accessor:"name",sortable:true},{accessor:"price"}]} height={400}/></MantineProvider>);
