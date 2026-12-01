import { createApp, h } from "vue"; import {rows} from "./_data.js";
createApp({render:()=>h("div",JSON.stringify(rows))}).mount("#r");
