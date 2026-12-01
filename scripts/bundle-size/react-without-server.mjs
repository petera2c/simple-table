import * as esbuild from "esbuild"; import zlib from "zlib"; import fs from "fs";
const r = await esbuild.build({ entryPoints:["entries/st-react.jsx"], bundle:true, minify:true, format:"esm", platform:"browser", target:"es2020", outfile:"out/st-react-noserver.js", jsx:"automatic", define:{"process.env.NODE_ENV":'"production"'}, loader:{".css":"empty"}, metafile:true,
 plugins:[{name:"stub",setup(b){b.onResolve({filter:/^react-dom\/server$/},()=>({path:"x",namespace:"stub"}));b.onLoad({filter:/.*/,namespace:"stub"},()=>({contents:"export function renderToStaticMarkup(){return ''}"}))}}]});
const buf=fs.readFileSync("out/st-react-noserver.js"); console.log("st-react-noserver", buf.length, zlib.gzipSync(buf,{level:9}).length);
