export interface interfaceCountryAll {
  code: number
  status: boolean
  message?: string
  error?: string[]|string;
  data?: interfaceCountryAllDaum[]
}

export interface interfaceCountryAllDaum {
  id: number
  name: string
  active: boolean
}
