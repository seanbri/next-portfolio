import { createFormatter, createTranslator } from 'next-intl'
import { vi } from 'vitest'
import messages from './messages/en.json'

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace?: never) =>
    createTranslator({ locale: 'en', messages, namespace }),
  getFormatter: async () => createFormatter({ locale: 'en' }),
}))
