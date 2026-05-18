import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PhotosService {
  private baseUrl = `${environment.apiUrl}/photos`;

  constructor(private http: HttpClient) {}

  getPhotos(albumId: string, page: number) {
    return this.http.get<any>(`${this.baseUrl}/album/${albumId}?page=${page}`);
  }

  uploadPhoto(albumId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<any>(`${this.baseUrl}/upload/${albumId}`, formData);
  }

  react(photoId: string, isLike: boolean) {
    return this.http.post(`${this.baseUrl}/${photoId}/react?isLike=${isLike}`, {});
  }

  deletePhoto(photoId: string) {
    return this.http.delete(`${this.baseUrl}/${photoId}`);
  }
}
