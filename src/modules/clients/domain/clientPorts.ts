import type { Client, ClientContent } from './client'
import type { Testimonial, TestimonialContent } from './testimonial'

/** Shared by both lists: each keeps its own order. */
interface OrderedRepository<Item, Content> {
  list(): Promise<readonly Item[]>
  findById(id: string): Promise<Item | null>
  /** Adds at the end of the list. */
  create(content: Content): Promise<Item>
  update(id: string, content: Content): Promise<void>
  reorder(ids: readonly string[]): Promise<void>
  delete(id: string): Promise<void>
}

export interface ClientRepository extends OrderedRepository<
  Client,
  ClientContent
> {
  setVisible(id: string, visible: boolean): Promise<void>
}

export type TestimonialRepository = OrderedRepository<
  Testimonial,
  TestimonialContent
>

type LogoReference = {
  readonly mediaId: string
  readonly label: string
  readonly href: string
}

/** Implemented with the media module: which images exist and where they are used. */
export interface ClientMedia {
  findExisting(ids: readonly string[]): Promise<ReadonlySet<string>>
  syncReferences(
    clientId: string,
    references: readonly LogoReference[],
  ): Promise<void>
}
