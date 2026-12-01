import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { CompactTable } from "@table-library/react-table-library/compact";
import { useSort } from "@table-library/react-table-library/sort";
function T(){const data={nodes:rows};const sort=useSort(data,{},{sortFns:{NAME:a=>a.sort((x,y)=>x.name.localeCompare(y.name))}});return <CompactTable columns={[{label:"Product",renderCell:i=>i.name,sort:{sortKey:"NAME"}},{label:"Price",renderCell:i=>i.price}]} data={data} sort={sort}/>}
createRoot(document.getElementById("r")).render(<T/>);
