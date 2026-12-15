import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it, vi } from 'vitest';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  let component: MenuComponent;
  let fixture: ComponentFixture<MenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MenuComponent],
      providers: [provideRouter([]), provideTranslocoTesting()],
    });

    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should emit navigate event when clicked', () => {
    const emitSpy = vi.spyOn(component.navigate, 'emit');
    component.onClick();
    expect(emitSpy).toHaveBeenCalled();
  });
});
