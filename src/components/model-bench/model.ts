import anthropic from './icons/anthropic.svg?raw'
import openai from './icons/openai.svg?raw'

/**
 * Turns a result's file name, such as claude-opus-5-6-high, into a name to
 * show, the effort it ran on and its maker's icon.
 */
export function describeModel(slug: string) {
  const [, id, effort] =
    slug.match(/^(.*?)(?:-(minimal|low|medium|high|xhigh|max))?$/) ?? []
  const name = id
    // Claude writes versions as 5-6.
    .replace(/(\d)-(?=\d)/g, '$1.')
    .split(/[-_]/)
    .map((word) =>
      word === 'gpt' ? 'GPT' : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ')
  const icon = id.startsWith('claude')
    ? anthropic
    : id.startsWith('gpt')
      ? openai
      : undefined
  return { name, effort, icon }
}
