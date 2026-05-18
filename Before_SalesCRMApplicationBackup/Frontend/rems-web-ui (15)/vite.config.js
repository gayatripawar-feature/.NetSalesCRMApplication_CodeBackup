// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })



import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mkcert from 'vite-plugin-mkcert';

export default defineConfig({
  plugins: [react(), mkcert()],
  server: {
    https: true, // keep HTTPS since app runs on https://localhost:5173

    proxy: {
      '/api': {
        target: 'http://app-rems-security-service-sandbox-inc.azurewebsites.net', //  .NET backend URL
        changeOrigin: true,
        secure: false, // disable SSL check since backend runs on HTTP
      },
    },
  },
});
