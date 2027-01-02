export interface InterfaceFetchInstrument {
    code:    number;
    status:  boolean;
    message: string;
    error?:   string|string[]|null;
    data?:    InterfaceFetchInstrumentDatum[];
}

export interface InterfaceFetchInstrumentDatum {
    id:             number;
    masterscriptid: number;
    exchangeid:     number;
    instrument:     string;
    segmentid:      number;
    Broker:         number;
    Masterscript:   InterfaceFetchInstrumentMaster;
    ExchangeMaster: InterfaceFetchInstrumentMaster;
    SegmentMaster:  InterfaceFetchInstrumentMaster;
}

export interface InterfaceFetchInstrumentMaster {
    id:       number;
    name:     string;
    active:   boolean;
    country?: number;
}

export interface InterfaceFetchInstrumentMasterscript {
    id:          number;
    name:        string;
    active:      boolean;
    allow_trade: boolean;
    lpt:         string;
    ask:         string;
    bid:         string;
    updatedTime: null;
    addedby:     number;
    segment:     number;
    exchange:    number;
    country:     number;
}
