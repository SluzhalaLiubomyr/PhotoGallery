import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyAlbumsComponent } from './my-albums.component';

describe('MyAlbums', () => {
  let component: MyAlbumsComponent;
  let fixture: ComponentFixture<MyAlbumsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyAlbumsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MyAlbumsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
