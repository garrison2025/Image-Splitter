import {defineConfig} from 'astro/config';
import site from './src/data/site.json' with {type:'json'};
export default defineConfig({output:'static',trailingSlash:'always',build:{format:'directory'},site:site.origin});
