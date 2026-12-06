import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({root:resolve('editor'),base:'/editor/',worker:{format:'es'},build:{outDir:resolve('dist-editor'),emptyOutDir:true},server:{port:4174,strictPort:true},preview:{port:4174,strictPort:true}});