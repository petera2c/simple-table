import { render } from "solid-js/web"; import {rows} from "./_data.js";
render(()=>{const d=document.createElement("div");d.textContent=JSON.stringify(rows);return d}, document.getElementById("r"));
