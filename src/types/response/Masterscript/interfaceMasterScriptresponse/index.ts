export interface InterfaceMasterScriptresponse {
    code:    number;
    status:  boolean;
    message?: string;
    error?:   null|string|string[];
    data?:    InterfaceMasterScriptresponseDatum[];
}

export interface InterfaceMasterScriptresponseDatum {
    id:             number;
    name:           string;
    active:         boolean;
    allow_trade:    boolean;
    lpt:            string;
    ask:            string;
    bid:            string;
    updatedTime:    null;
    addedby:        number;
    segment:        number;
    exchange:       number;
    country:        number;
    segmentMaster:  InterfaceMasterScriptresponseCountryTable;
    exchangeMaster: InterfaceMasterScriptresponseCountryTable;
    countryTable:   InterfaceMasterScriptresponseCountryTable;
}

export interface InterfaceMasterScriptresponseCountryTable {
    id:       number;
    name:     string;
    active:   boolean;
    country?: number;
}
