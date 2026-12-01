import * as esbuild from "esbuild"; import zlib from "zlib"; import fs from "fs";
const entries = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync("entries").filter(f=>!f.startsWith("_"));
const res = {};
for (const f of entries) {
  const name = f.replace(/\.(jsx?|tsx?)$/,"");
  try {
    const r = await esbuild.build({ entryPoints:["entries/"+f], bundle:true, minify:true, format:"esm", platform:"browser", target:"es2020",
      outfile:"out/"+name+".js", write:true, metafile:true, jsx:"automatic", logLevel:"silent",
      define:{"process.env.NODE_ENV":'"production"', "global":"globalThis"},
      loader:{".css":"empty",".woff":"empty",".woff2":"empty",".ttf":"empty",".eot":"empty",".svg":"empty",".png":"empty"},
      conditions:["browser","production","import","module"], mainFields:["browser","module","main"] });
    const buf = fs.readFileSync("out/"+name+".js");
    res[name] = { min: +(buf.length/1000).toFixed(1), gzip: +(zlib.gzipSync(buf,{level:9}).length/1000).toFixed(1) };
  } catch(e) { res[name] = { error: String(e.message).slice(0,400) }; }
  console.log(name, JSON.stringify(res[name]));
}
fs.writeFileSync("results-"+Date.now()+".json", JSON.stringify(res,null,1));
