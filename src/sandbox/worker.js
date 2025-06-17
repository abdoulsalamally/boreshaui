// const { parentPort } = require('worker_threads');
// const esbuild = require('esbuild');
// const memfs = require('memfs');
// const { createFsFromVolume, Volume } = require('memfs');
// const actualFs = require('fs');
// const path = require('path');

// function writeFileSyncEnsureDir(fs, filePath, content, options) {
//   const dir = path.dirname(filePath);
//   fs.mkdirSync(dir, { recursive: true }); // Ensure the directory exists
//   fs.writeFileSync(filePath, content, options);
// }

// parentPort.on(
//   'message',
//   async ({ fsJson, componentPath, allowedDependencies }) => {
//     try {
//       // Reconstruct the filesystem from the serialized data
//       const fs = createFsFromVolume(Volume.fromJSON(fsJson));
//       // Convert the allowed dependencies Map back from its serialized form
//       const allowedDeps = new Map(allowedDependencies);

//       const result = await esbuild.build({
//         entryPoints: [componentPath],
//         bundle: true,
//         format: 'esm',
//         write: false,
//         outfile: '/dist/bundle.js',
//         loader: {
//           '.js': 'jsx',
//           '.jsx': 'jsx',
//         },
//         jsx: 'transform',
//         jsxFactory: 'React.createElement', // Default for React
//         jsxFragment: 'React.Fragment', // Default for React
//         plugins: [
//           {
//             name: 'memfs',
//             setup(build) {
//               // Intercept file resolution
//               build.onResolve({ filter: /.*/ }, (args) => {
//                 if (args.path.startsWith('/')) {
//                   return { path: args.path, namespace: 'memfs' };
//                 }
//                 // return { path: args.path };
//               });

//               // Intercept file loading
//               build.onLoad({ filter: /.*/, namespace: 'memfs' }, (args) => {
//                 try {
//                   const contents = fs.readFileSync(args.path, 'utf8');
//                   return { contents, loader: 'jsx' };
//                 } catch (error) {
//                   return { errors: [{ text: error.message }] };
//                 }
//               });
//             },
//           },
//         ],
//         define: {
//           'process.env.NODE_ENV': '"production"',
//         },
//       });

//       // Write the output files to the virtual filesystem
//       result.outputFiles.forEach((file) => {
//         writeFileSyncEnsureDir(fs, file.path, file.contents, 'utf8');
//       });

//       const bundleContent = fs.readFileSync('/dist/bundle.js', 'utf8');
//       parentPort.postMessage({
//         success: true,
//         result: bundleContent,
//       });
//     } catch (error) {
//       parentPort.postMessage({
//         success: false,
//         error: error.message,
//       });
//     }
//   },
// );

const { parentPort } = require('worker_threads');
const esbuild = require('esbuild');
const { Volume } = require('memfs');
const { createFsFromVolume } = require('memfs');

parentPort.on('message', async ({ fsJson, componentPath, allowedDependencies }) => {
  try {
    // Create virtual filesystem from received JSON
    const fs = createFsFromVolume(Volume.fromJSON(fsJson));

    const result = await esbuild.build({
      entryPoints: [componentPath],
      bundle: true,
      format: 'esm',
      write: false,
      outfile: '/bundle.js', // this is a virtual file, not actually written
      loader: {
        '.js': 'jsx',
        '.jsx': 'jsx',
      },
      jsx: 'transform',
      jsxFactory: 'React.createElement',
      jsxFragment: 'React.Fragment',
      plugins: [
        {
          name: 'memfs',
          setup(build) {
            // Resolve files from virtual memory
            build.onResolve({ filter: /.*/ }, (args) => {
              if (args.path.startsWith('/')) {
                return { path: args.path, namespace: 'memfs' };
              }
              return { path: args.path, external: true }; // External dependencies
            });

            build.onLoad({ filter: /.*/, namespace: 'memfs' }, (args) => {
              try {
                const contents = fs.readFileSync(args.path, 'utf8');
                return { contents, loader: 'jsx' };
              } catch (error) {
                return { errors: [{ text: error.message }] };
              }
            });
          },
        },
      ],
      define: {
        'process.env.NODE_ENV': '"production"',
      },
    });

    // Return the compiled bundle directly
    const bundleContent = result.outputFiles[0].text;

    parentPort.postMessage({
      success: true,
      result: bundleContent,
    });
  } catch (error) {
    parentPort.postMessage({
      success: false,
      error: error.message,
    });
  }
});

