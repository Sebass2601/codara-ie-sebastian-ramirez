// Links to one real file of the project. It must only receive files that exist.
const REPOSITORY = 'https://github.com/Sebass2601/codara-ie-sebastian-ramirez/blob/main'

/** The path of a file, which opens its code. */
export function FileLink({ file }: { file: string }) {
  return (
    <a href={`${REPOSITORY}/${file}`} target="_blank" rel="noreferrer">
      <code>{file}</code>
    </a>
  )
}
