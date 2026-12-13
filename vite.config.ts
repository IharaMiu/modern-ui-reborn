import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import { copyFileSync, existsSync, readFileSync } from 'fs';
import path from 'path';

const pkg = JSON.parse(readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')) as { version: string };

/**
 * 构建输出先落到 dist/，规避 Vite outDir='.' 覆盖源文件的警告，
 * 再将 SillyTavern 清单所需的入口产物同步回根目录。
 */
function syncRootExtensionArtifacts(): Plugin {
  return {
    name: 'sync-root-extension-artifacts',
    closeBundle() {
      const rootDir = process.cwd();
      const distDir = path.resolve(rootDir, 'dist');
      for (const fileName of ['index.js', 'style.css']) {
        const srcPath = path.join(distDir, fileName);
        if (existsSync(srcPath)) {
          copyFileSync(srcPath, path.join(rootDir, fileName));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [vue(), syncRootExtensionArtifacts()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: path.resolve(process.cwd(), 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'style.css';
          }
          return assetInfo.name || '';
        },
      },
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    // 版本号只认 package.json，避免源码里再维护一份会漂移的字面量。
    __PLUGIN_VERSION__: JSON.stringify(pkg.version),
  },
});
