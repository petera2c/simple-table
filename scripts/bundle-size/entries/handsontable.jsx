import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { HotTable } from "@handsontable/react-wrapper";
import { registerAllModules } from "handsontable/registry";
registerAllModules();
createRoot(document.getElementById("r")).render(<HotTable data={rows} colHeaders columnSorting filters dropdownMenu height={400} licenseKey="non-commercial-and-evaluation"/>);
