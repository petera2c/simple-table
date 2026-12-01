import { createRoot } from "react-dom/client"; import {rows} from "./_data.js";
import { GridComponent, ColumnsDirective, ColumnDirective, Inject, Page, Sort, Filter } from "@syncfusion/ej2-react-grids";
createRoot(document.getElementById("r")).render(<GridComponent dataSource={rows} allowPaging allowSorting allowFiltering height={400}><ColumnsDirective><ColumnDirective field="name"/><ColumnDirective field="price"/></ColumnsDirective><Inject services={[Page,Sort,Filter]}/></GridComponent>);
