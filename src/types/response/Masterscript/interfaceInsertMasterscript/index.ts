export interface interfaceInsertMasterscript {
  code: number
  status: boolean
  message?: string
  error?: string|string[]|null
  data?: interfaceInsertMasterscriptData
}

export interface interfaceInsertMasterscriptData {
  id: number
  name: string
  active: boolean
  allow_trade: boolean
  lpt: string
  ask: string
  bid: string
  updatedTime: string
  addedby: number
  segment: number
  exchange: number
  country: number
  segmentMaster: interfaceInsertMasterscriptSegmentMaster
  exchangeMaster: interfaceInsertMasterscriptExchangeMaster
  countryTable: interfaceInsertMasterscriptCountryTable
}

export interface interfaceInsertMasterscriptSegmentMaster {
  id: number
  name: string
  active: boolean
}

export interface interfaceInsertMasterscriptExchangeMaster {
  id: number
  name: string
  active: boolean
  country: number
}

export interface interfaceInsertMasterscriptCountryTable {
  id: number
  name: string
  active: boolean
}
