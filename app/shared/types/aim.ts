export interface WeeklyAim {
  id?: string | number;
  weeknum: number;
  year: number;
  aims: string;
}

export interface YearlyAim {
  year: number;
  content: string;
}
