
export enum RequestType {
  CEDENTE = 'cedente',
  ACQUIRENTE = 'acquirente'
}

export interface DatabaseRecord {
  id: string;
  requestDate: string;
  type: RequestType;
  creditNature: string;
  amount: number;
  email: string;
  phone: string;
  introducer: string;
  notes: string;
  createdAt: number;
}

export interface FilterOptions {
  type?: RequestType;
  searchTerm?: string;
}
