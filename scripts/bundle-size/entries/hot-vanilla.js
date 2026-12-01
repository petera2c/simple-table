import {rows} from "./_data.js"; import Handsontable from "handsontable/base"; import { registerAllModules } from "handsontable/registry";
registerAllModules(); new Handsontable(document.getElementById("r"),{data:rows,colHeaders:true,columnSorting:true,filters:true,dropdownMenu:true,height:400,licenseKey:"non-commercial-and-evaluation"});
