export interface Account {
  id: string;
  platform: string;
  accountName: string;
  username: string;
  email: string;
  password: string;
  apiKey: string;
  tags: string[];
  notes: string;
  category: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  keyword: string;
  category: string;
  status: string;
  platform: string;
  tags: string[];
}
