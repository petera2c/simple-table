import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
createRoot(document.getElementById("r")).render(<div>{JSON.stringify(rows)}</div>);
