import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
// Dynamic base path: uses repository name for GitHub Pages, root for custom domains
const getBasePath = () => {
    // If using a custom domain, GitHub Pages serves from root
    if (process.env.GITHUB_PAGES_CUSTOM_DOMAIN) {
        return "/";
    }
    
    // For GitHub Pages without custom domain, use repository name
    const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
    return repoName ? `/${repoName}/` : "/";
};

export default defineConfig({
    plugins: [tailwindcss(), react()],
    base: getBasePath()
});