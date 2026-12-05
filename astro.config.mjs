import {defineConfig} from 'astro/config';
export default defineConfig({output:'static',trailingSlash:'always',build:{format:'directory'}, ...(process.env.SITE_ORIGIN?{site:process.env.SITE_ORIGIN}:{})});
