import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { PhotosService } from '../../services/photos.service';
import { switchMap } from 'rxjs/operators';
import { getRouteParam } from '../../shared/routing/get-route-param';
import { AuthService } from '../../services/auth.service';
import { AlbumsService } from '../../services/albums.service';

@Component({
  selector: 'app-photo-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './photo-gallery.html',
  styleUrls: ['./photo-gallery.scss'],
})
export class PhotoGalleryComponent implements OnInit {
  photos: any[] = [];

  selectedFile: File | null = null;

  albumId!: string;
  isOwner = false;

  currentPage = 1;
  totalPages = 1;

  selectedImage: string | null = null;

  constructor(
    private photosService: PhotosService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private albumsService: AlbumsService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) return;

    this.albumId = id;
    this.loadPhotos();
    this.albumsService.getAlbum(id).subscribe((album: any) => {
      const token = this.authService.getToken();

      if (!token) return;

      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log(payload);

      const userId =
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

      const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

      this.isOwner = userId === album.userId || role === 'Admin';
    });
  }

  loadPhotos(): void {
    this.photosService.getPhotos(this.albumId, this.currentPage).subscribe({
      next: (res: any) => {
        this.photos = res.items;
        this.totalPages = res.totalPages;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Load photos error:', err),
    });
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
  }

  upload(): void {
    if (!this.selectedFile) return;

    this.photosService.uploadPhoto(this.albumId, this.selectedFile).subscribe({
      next: () => {
        this.loadPhotos();
        this.selectedFile = null;
      },
      error: (err) => console.error('Upload error:', err),
    });
  }

  react(photoId: string, isLike: boolean): void {
    this.photosService.react(photoId, isLike).subscribe(() => this.loadPhotos());
  }

  deletePhoto(photoId: string): void {
    this.photosService.deletePhoto(photoId).subscribe(() => this.loadPhotos());
  }

  openImage(path: string): void {
    this.selectedImage = path;
  }

  closeImage(): void {
    this.selectedImage = null;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadPhotos();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadPhotos();
    }
  }
}
