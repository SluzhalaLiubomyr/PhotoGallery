import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AlbumsService } from '../../services/albums.service';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-albums',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './albums.html',
  styleUrls: ['./albums.scss'],
})
export class AlbumsComponent implements OnInit {
  [x: string]: any;
  albums: any[] = [];
  currentPage = 1;
  totalPages = 1;

  newTitle = '';

  constructor(
    private albumsService: AlbumsService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadAlbums();
  }

  loadAlbums(): void {
    this.albumsService.getAlbums(this.currentPage).subscribe({
      next: (res: any) => {
        this.albums = res.items;
        this.totalPages = res.totalPages;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ALBUMS ERROR:', err);
      },
    });
  }

  loadMyAlbums(): void {
    this.albumsService.getMyAlbums(this.currentPage).subscribe({
      next: (res: any) => {
        this.albums = res;
        this.totalPages = 1; // або якщо бекенд додасть pagination
      },
      error: (err) => {
        console.error('MY ALBUMS ERROR:', err);
      },
    });
  }

  openAlbum(id: string) {
    this.router.navigate(['/albums', id]);
  }

  createAlbum() {
    if (!this.newTitle.trim()) return;

    this.albumsService.createAlbum(this.newTitle).subscribe(() => {
      this.newTitle = '';
      this.loadAlbums();
    });
  }
  deleteAlbum(id: string) {
    this.albumsService.deleteAlbum(id).subscribe({
      next: () => {
        this.albums = this.albums.filter((a) => a.id !== id);
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadAlbums();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadAlbums();
    }
  }
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/albums']);
  }
}
