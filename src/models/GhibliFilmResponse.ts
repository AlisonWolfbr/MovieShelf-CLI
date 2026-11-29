/** Contrato dos campos da Studio Ghibli API utilizados pela aplicação. */
export interface GhibliFilmResponse {
  id: string;
  title: string;
  original_title: string;
  director: string;
  release_date: string;
  running_time: string;
  rt_score: string;
}
