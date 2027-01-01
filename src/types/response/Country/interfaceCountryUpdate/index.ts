export interface interfaceCountryUpdate {
  code: number
  status: boolean
  message?: string
  error?: string|string[]
  data?: interfaceCountryUpdateData
}

export interface interfaceCountryUpdateData {
  id: number
  name: string
  active: boolean
}
