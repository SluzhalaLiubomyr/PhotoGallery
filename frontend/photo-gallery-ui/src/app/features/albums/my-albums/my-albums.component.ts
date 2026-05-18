import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlbumsService } from '../../../services/albums.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-my-albums',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-albums.html',
  styleUrls: ['./my-albums.scss'],
})
export class MyAlbumsComponent implements OnInit {
  albums: any[] = [];
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;
  newTitle = '';

  constructor(
    private albumsService: AlbumsService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadMyAlbums();
  }

  loadMyAlbums(): void {
    this.albumsService.getMyAlbums(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        this.albums = res.items;
        this.totalPages = res.totalPages;
        this.cdr.detectChanges();
      },
    });
  }

  openAlbum(id: string) {
    this.router.navigate(['/albums', id]);
  }
  deleteAlbum(id: string) {
    this.albumsService.deleteAlbum(id).subscribe({
      next: () => {
        this.loadMyAlbums();
      },
      error: (err) => console.error(err),
    });
  }
  createAlbum(): void {
    if (!this.newTitle.trim()) return;

    this.albumsService.createAlbum(this.newTitle).subscribe({
      next: () => {
        this.newTitle = '';
        this.loadMyAlbums(); // refresh
      },
      error: (err) => console.error(err),
    });
  }
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadMyAlbums();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadMyAlbums();
    }
  }
}
