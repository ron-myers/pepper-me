import type { MDXComponents } from 'mdx/types'
import { Exchange } from '@/components/Exchange'
import { AppPrompt, InstallPrompt } from '@/components/InstallPrompt'
import { Pre } from '@/components/mdx-code'
import { Table } from '@/components/mdx-table'
import { slugify, textOf } from '@/lib/slug'

// H2s get an id from their text, so every section can be linked and jumped to.
function H2({ children, id, ...rest }: React.ComponentProps<'h2'>) {
  return (
    <h2 id={id ?? slugify(textOf(children))} {...rest}>
      {children}
    </h2>
  )
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    pre: Pre,
    h2: H2,
    table: Table,
    Exchange,
    InstallPrompt,
    AppPrompt,
    ...components,
  }
}
