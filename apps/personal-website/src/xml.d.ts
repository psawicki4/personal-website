/** For `import file from './file.xml' with { loader: 'text' }`. */
declare module '*.xml' {
  const content: string;
  export default content;
}
