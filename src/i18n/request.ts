import { getRequestConfig } from 'next-intl/server'
import { profile } from '@/content/profile'
import type messages from '../../messages/en.json'

const locale = 'en'

export default getRequestConfig(async () => ({
  locale,
  messages: (await import(`../../messages/${locale}.json`)).default,
  timeZone: profile.timeZone,
}))

// A key that is not in the messages is a type error.
declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof messages
  }
}
