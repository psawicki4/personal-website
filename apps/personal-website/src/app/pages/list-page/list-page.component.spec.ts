import { TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { FakeMatIconRegistry } from '@angular/material/icon/testing';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ListPageComponent } from './list-page.component';

describe('ListPageComponent', () => {
  let page: HTMLElement;
  let stable: () => Promise<unknown>;

  beforeEach(async () => {
    // There is no layout in jsdom, and a list without a height shows nothing
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(500);
    TestBed.configureTestingModule({
      providers: [
        provideTranslocoTesting({
          pl: {
            LIST: {
              'room-number': 'Pokój numer',
              'room-nr': 'Pokój nr',
              reservation: 'rezerwacja',
              cancel: 'Anuluj',
              reserve: 'Rezerwuj',
              'delete-reservation': 'Usuń rezerwację',
            },
          },
        }),
        { provide: MatIconRegistry, useClass: FakeMatIconRegistry },
      ],
    });

    const fixture = TestBed.createComponent(ListPageComponent);
    page = fixture.nativeElement as HTMLElement;
    document.body.append(page);
    stable = () => fixture.whenStable();
    await vi.waitFor(() => expect(option(1)).toBeDefined());
  });

  const option = (id: number) =>
    [...page.querySelectorAll<HTMLElement>('[role=option]')].find((room) =>
      new RegExp(`Pokój numer ${id}(?!\\d)`).test(room.textContent)
    );
  const button = (name: string) =>
    [...page.querySelectorAll('button')].find((element) => (element.ariaLabel ?? element.textContent.trim()) === name);
  const click = async (element: HTMLElement | undefined) => {
    element?.click();
    await stable();
  };

  it('should book a room and cancel the reservation', async () => {
    await click(option(3));
    await click(button('Rezerwuj'));

    expect(option(3)?.textContent).toContain('rezerwacja');
    expect(button('Rezerwuj')).toBeUndefined();

    await click(button('Usuń rezerwację: Pokój nr 3'));

    expect(option(3)?.textContent).not.toContain('rezerwacja');
    expect(button('Usuń rezerwację: Pokój nr 3')).toBeUndefined();
  });

  it('should also cancel the reservation from the details of a booked room', async () => {
    await click(option(3));
    await click(button('Rezerwuj'));
    await click(option(3));

    await click(button('Usuń rezerwację'));

    expect(option(3)?.textContent).not.toContain('rezerwacja');
  });

  it('should clear the selection and return to the list when the details are closed', async () => {
    await click(option(2));
    expect(option(2)?.ariaSelected).toBe('true');

    await click(button('Anuluj'));

    expect(option(2)?.ariaSelected).toBe('false');
    expect(document.activeElement).toBe(page.querySelector('[role=listbox]'));
  });
});
