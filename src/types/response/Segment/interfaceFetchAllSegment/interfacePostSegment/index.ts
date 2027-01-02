export interface InterfacePostSegment {
    code:    number;
    status:  boolean;
    message?: string;
    error?:   null|string|string[];
    data?:    InterfacePostSegmentData;
}

export interface InterfacePostSegmentData {
    id:     number;
    name:   string;
    active: boolean;
}
