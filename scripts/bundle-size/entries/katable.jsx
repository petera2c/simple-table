import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { Table } from "ka-table"; import { DataType, SortingMode } from "ka-table/enums";
createRoot(document.getElementById("r")).render(<Table columns={[{key:"name",title:"Product",dataType:DataType.String},{key:"price",title:"Price",dataType:DataType.Number}]} data={rows} rowKeyField="id" sortingMode={SortingMode.Single}/>);
