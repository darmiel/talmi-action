import commonjs from '@rollup/plugin-commonjs'
import nodeResolve from '@rollup/plugin-node-resolve'
import typescript from '@rollup/plugin-typescript'

const commonOutput = {
  esModule: true,
  format: 'es',
  sourcemap: true
}

const common = {
  plugins: [typescript(), nodeResolve({ preferBuiltins: true }), commonjs()]
}

export default [
  {
    input: 'src/main.ts',
    output: {
      file: 'dist/main.js',
      ...commonOutput
    },
    ...common
  },
  {
    input: 'src/post.ts',
    output: {
      file: 'dist/post.js',
      ...commonOutput
    },
    ...common
  }
]
