export interface InterfaceFetchAllSegment {
    code:    number;
    status:  boolean;
    message?: string;
    error?:   string|string[]|null;
    data:InterfaceFetchAllSegmentDatum[];
}

export interface InterfaceFetchAllSegmentDatum {
    id:     number;
    name:   string;
    active: boolean;
}
