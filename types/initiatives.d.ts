export interface Country {
  name: string;
  coords: [number, number]; // opcional porque en el schema estaba con `?`
}

export interface City {
  name: string;
  coords: [number, number];
}

export interface Location {
  country: Country;
  cities: City[];
}

export interface Institution {
  name?: string; // en tu schema lo comentaste, por eso lo pongo opcional
  website: string;
  type: string;
}

export interface Initiative {
  _id?: string;
  name: string;
  description: string;
  thematicAxis: string[];
  map: boolean;
  locations: Location[];
  scope: string;
  institution: Institution;
  executor: string;
  involvedActors: string[];
  justification: string;
  objective: string;
  startDate: string;
  endDate: string;
  results: string;
  targetGroup: string;
  createdAt?: string;
  updatedAt?: string;

  actionType: string;
  published: boolean;
}

export interface ApiResponse {
  data: Initiative[];
}
