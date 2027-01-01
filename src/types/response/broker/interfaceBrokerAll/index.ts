// interfaceBrokerAll

export interface interfaceBrokerAll {
  code: number
  message?: string
  data?: interfaceBrokerAllDaum[]
  status: boolean
  error?: string[]|string
}

export interface interfaceBrokerAllDaum {
  id: number
  name: string
  fullname: string
  image: string
  support_email: string
  active: boolean
  deleted: boolean
  addedby: number
  updatedby: any
  addedaate: string
  updatedate: string
}
