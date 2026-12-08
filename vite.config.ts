import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import glsl from 'vite-plugin-glsl';
import { ignitiaApiPlugin } from './server/viteApiPlugin';

export default defineConfig(({ mode }) => {
  // Load server-side environment variables for the Node dev/preview API middleware only
  const env = loadEnv(mode, process.cwd(), '');
  if (env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID) {
    process.env.RAZORPAY_KEY_ID = env.RAZORPAY_KEY_ID;
  }
  if (env.RAZORPAY_KEY_SECRET && !process.env.RAZORPAY_KEY_SECRET) {
    process.env.RAZORPAY_KEY_SECRET = env.RAZORPAY_KEY_SECRET;
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      glsl(),
      ignitiaApiPlugin(),
    ],
    server: {
      watch: {
        ignored: ['**/server/data/**'],
      },
    },
    build: {
      target: 'esnext',
      rollupOptions: {
        output: {
          manualChunks: {
            three: ['three', '@react-three/fiber', '@react-three/drei'],
            gsap: ['gsap', 'lenis'],
          },
        },
      },
    },
  };
});
