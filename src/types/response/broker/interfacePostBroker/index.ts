export interface InterfacePostBroker {
    code:    number;
    message?: string;
    data?:    InterfacePostBrokerData;
    status:  boolean;
    error?:   string|string[]|null;
}

export interface InterfacePostBrokerData {
    id:            number;
    name:          string;
    fullname:      string;
    image:         string;
    support_email: string;
    active:        boolean;
    deleted:       boolean;
    addedby:       number;
    updatedby:     number;
    addedaate:     Date;
    updatedate:    Date;
}
