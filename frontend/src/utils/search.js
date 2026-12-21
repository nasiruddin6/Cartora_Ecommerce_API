const toWords = (text) =>
  text
    .toLowerCase()
    .replace(/['’]s?\b/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

/**
 * True when every search word starts a word in `texts`,
 * so "men" matches "Men’s Jacket" but not "women".
 */
export const matchesSearch = (query, texts) => {
  const searchWords = toWords(query)
  const words = toWords(texts.join(' '))
  return (
    searchWords.length > 0 &&
    searchWords.every((searchWord) => words.some((word) => word.startsWith(searchWord)))
  )
}
