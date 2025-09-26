import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'  // 👈 make sure this matches installed package

export default defineConfig({
  plugins: [react(), tailwind()],
})
