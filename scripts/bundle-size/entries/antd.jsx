import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { Table } from "antd";
const columns=[{dataIndex:"name",title:"Product",sorter:(a,b)=>a.name.localeCompare(b.name),filters:[{text:"L",value:"L"}],onFilter:(v,r)=>r.name.startsWith(v)},{dataIndex:"price",title:"Price",sorter:(a,b)=>a.price-b.price}];
createRoot(document.getElementById("r")).render(<Table rowKey="id" columns={columns} dataSource={rows} pagination={{pageSize:10}} scroll={{y:400}} virtual/>);
