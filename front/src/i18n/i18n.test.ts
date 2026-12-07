import { describe, expect, it } from 'vitest'
import { getLang, languages, stripLocale, t } from './ui'
import { translateError } from './errors'

describe('idioma', () => {
  it('getLang solo acepta los idiomas soportados', () => {
    expect(getLang('en')).toBe('en')
    expect(getLang('es')).toBe('es')
    expect(getLang('fr')).toBe('es')
    expect(getLang(null)).toBe('es')
  })

  it('hay español e inglés', () => {
    expect(Object.keys(languages)).toEqual(['es', 'en'])
  })
})

describe('t', () => {
  it('traduce y reemplaza variables', () => {
    expect(t('es', 'navHello', { name: 'Ana' })).toBe('Hola, Ana')
    expect(t('en', 'navHello', { name: 'Ana' })).toContain('Ana')
    expect(t('en', 'navHello')).not.toBe(t('es', 'navHello'))
  })
})

describe('stripLocale', () => {
  it('quita el prefijo de idioma que no es el predeterminado', () => {
    expect(stripLocale('/en/producto/1')).toBe('/producto/1')
    expect(stripLocale('/en')).toBe('/')
    expect(stripLocale('/producto/1')).toBe('/producto/1')
    expect(stripLocale('/es/producto/1')).toBe('/es/producto/1')
  })
})

describe('translateError', () => {
  it('traduce al inglés los errores conocidos del backend', () => {
    expect(translateError('en', 'Correo o contraseña incorrectos.')).toBe('Incorrect email or password.')
  })

  it('en español o sin traducción deja el mensaje igual', () => {
    expect(translateError('es', 'Correo o contraseña incorrectos.')).toBe('Correo o contraseña incorrectos.')
    expect(translateError('en', 'Mensaje nuevo sin traducir')).toBe('Mensaje nuevo sin traducir')
  })
})
