import { describe, expect, it } from 'vitest'
import { INTERFACE_LOCALES, INTERFACE_LOCALE_NAMES, serverLocaleFor } from './interfaceLocales'
import { vi } from './messages/vi'
import { en } from './messages/en'
import { createTranslate, currentLocale, currentTranslate, setActiveLocale } from './runtime'

describe('Vietnamese interface preview', () => {
  it('offers Vietnamese without changing the server locale contract', () => {
    expect(INTERFACE_LOCALES).toContain('vi')
    expect(INTERFACE_LOCALE_NAMES.vi).toContain('Tiếng Việt')
    expect(serverLocaleFor('vi')).toBe('en')
  })

  it('translates the language picker and keeps placeholders', () => {
    const t = createTranslate('vi')
    expect(t('settings.appLanguage')).toBe('Ngôn ngữ ứng dụng')
    expect(t('settings.languageAuto', { name: 'English' })).toBe('Thiết bị (English)')
    expect(t('home.echoTitle', { count: 1 })).toBe('1 thẻ sẵn sàng để ôn tập')
    expect(t('home.echoTitle', { count: 3 })).toBe('3 thẻ sẵn sàng để ôn tập')
    expect(t('media.playVideo')).toBe(createTranslate('en')('media.playVideo'))
  })

  it('uses Vietnamese for imperative copy but English for server requests', () => {
    try {
      setActiveLocale('vi')
      expect(currentTranslate()('settings.title')).toBe('Cài đặt')
      expect(currentLocale()).toBe('en')
    } finally {
      setActiveLocale('en')
    }
  })

  it('keeps the translated groups complete and their placeholders intact', () => {
    function check(translated: object, english: object) {
      expect(Object.keys(translated).sort()).toEqual(Object.keys(english).sort())
      for (const [key, value] of Object.entries(translated)) {
        const source = (english as Record<string, unknown>)[key]
        const tokens = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort()
        if (typeof value === 'string') {
          expect(typeof source).toBe('string')
          expect(tokens(value)).toEqual(tokens(source as string))
        } else if (Object.keys(value).length === 1 && typeof value.other === 'string') {
          expect(tokens(value.other)).toEqual(tokens(Object.values(source as object).join(' ')))
        } else {
          check(value, source as object)
        }
      }
    }
    for (const [group, value] of Object.entries(vi)) {
      check(value, en[group as keyof typeof vi])
    }
  })
})
