import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AlbumsService {
  private baseUrl = `${environment.apiUrl}/albums`;

  constructor(private http: HttpClient) {}

  getAlbums(page: number = 1) {
    return this.http.get<any>(`${this.baseUrl}?page=${page}`);
  }

  createAlbum(title: string) {
    return this.http.post<any>(`${this.baseUrl}`, { title });
  }
  getMyAlbums(page: number = 1, pageSize: number = 5) {
    return this.http.get(`${environment.apiUrl}/albums/my?page=${page}&pageSize=${pageSize}`);
  }
  getAlbum(id: string) {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }
  deleteAlbum(id: string) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
