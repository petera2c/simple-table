import { mount, flushSync } from "svelte"; import {rows} from "./_data.js";
flushSync(); document.getElementById("r").textContent=JSON.stringify(rows); window.m=mount;
