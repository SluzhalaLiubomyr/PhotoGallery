import { Routes } from '@angular/router';
import { AlbumsComponent } from './features/albums/albums.component';
import { PhotoGalleryComponent } from '../app/photos/photo-gallery/photo-gallery.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { MyAlbumsComponent } from './features/albums/my-albums/my-albums.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'albums',
    pathMatch: 'full',
  },

  {
    path: 'login',
    component: LoginComponent,
  },

  {
    path: 'register',
    component: RegisterComponent,
  },

  {
    path: 'albums',
    component: AlbumsComponent,
  },
  {
    path: 'albums/my',
    component: MyAlbumsComponent,
  },

  {
    path: 'albums/:id',
    component: PhotoGalleryComponent,
  },
];
