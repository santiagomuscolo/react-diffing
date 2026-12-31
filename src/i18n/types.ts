import type es from './dictionaries/es.json'
export type Language = 'en' | 'es'
export type Key = {
  [Group in keyof typeof es]: `${Group}.${keyof typeof es[Group] & string}`
}[keyof typeof es]
export type CountKey = keyof typeof es.history extends infer K
  ? K extends `${infer Name}_one` ? Name : never : never
