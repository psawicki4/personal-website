import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { JsonPipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MatAutocomplete, MatAutocompleteTrigger, MatOption } from '@angular/material/autocomplete';
import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatChipGrid, MatChipInput, MatChipInputEvent, MatChipRemove, MatChipRow } from '@angular/material/chips';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DateTime } from 'luxon';
import { CardComponent } from 'personal-website-components';
import { LangService } from 'utils';
import { provideDatepicker } from './datepicker';
import { DogDialogComponent } from './dog-dialog.component';
import { OnlyDigitsDirective } from './only-digits.directive';
import { Breed, BREEDS, EMPTY_PET, Pet } from './pet';
import { ageFrom, petSchema } from './pet.schema';

@Component({
  selector: 'psa-form',
  imports: [
    CardComponent,
    CdkTextareaAutosize,
    FormField,
    FormRoot,
    JsonPipe,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatButton,
    MatCheckbox,
    MatChipGrid,
    MatChipInput,
    MatChipRemove,
    MatChipRow,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatError,
    MatFormField,
    MatHint,
    MatIcon,
    MatInput,
    MatLabel,
    MatOption,
    MatRadioButton,
    MatRadioGroup,
    MatSlider,
    MatSliderThumb,
    MatSuffix,
    OnlyDigitsDirective,
    TranslocoDirective,
  ],
  providers: [provideDatepicker()],
  templateUrl: './form.component.html',
  styleUrl: './form.component.scss',
})
export class FormComponent {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly transloco = inject(TranslocoService);
  private readonly langService = inject(LangService);
  private readonly breedInput = viewChild(MatAutocompleteTrigger);

  protected readonly today = DateTime.now();
  protected readonly pet = signal(EMPTY_PET);
  protected readonly petForm = form(this.pet, petSchema, {
    submission: {
      action: ({ cat }) => {
        this.showMessage('valid-form', 'success-snackbar', { value: cat.name().value() });
        return Promise.resolve();
      },
      onInvalid: (petForm) => {
        petForm().errorSummary()[0]?.fieldTree().focusBoundControl();
        this.showMessage('invalid-form', 'error-snackbar');
      },
    },
  });

  protected readonly breedQuery = signal('');
  protected readonly matchingBreeds = computed(() => {
    const query = this.breedQuery().toLowerCase();
    const lang = this.langService.lang();
    return BREEDS.map((id) => ({ id, name: this.transloco.translate(`FORM.breeds.${id}`, {}, lang) })).filter(
      ({ name }) => name.toLowerCase().includes(query)
    );
  });
  protected readonly breedName = (breed: Breed | null) =>
    breed ? this.transloco.translate(`FORM.breeds.${breed}`) : '';

  protected readonly maliceLabel = (value: number) => ({ 0: '😇', 10: '😈' })[value] ?? `${value}`;

  constructor() {
    // The autocomplete translates the chosen breed only once
    effect(() => {
      this.langService.lang();
      this.breedInput()?.writeValue(untracked(this.petForm.cat.breed().value));
    });
  }

  protected onPetTypeChange(petType: Pet['petType']) {
    if (petType === 'dog') {
      this.dialog
        .open(DogDialogComponent)
        .afterClosed()
        .subscribe(() => this.petForm.petType().value.set('cat'));
    }
  }

  protected onBirthdayChange(birthday: DateTime | null) {
    if (birthday && birthday <= this.today) {
      this.petForm.cat.age().value.set(ageFrom(birthday));
    }
  }

  protected onPurebredChange(purebred: boolean) {
    if (!purebred) {
      this.petForm.cat.breed().value.set(null);
    }
  }

  protected addToy({ value, chipInput }: MatChipInputEvent) {
    const toy = value.trim();
    const toys = this.petForm.cat.toys().value;
    if (toy && !toys().includes(toy)) {
      toys.update((current) => [...current, toy]);
    }
    chipInput.clear();
  }

  protected removeToy(removed: string) {
    this.petForm.cat.toys().value.update((toys) => toys.filter((toy) => toy !== removed));
  }

  protected reset() {
    this.petForm().reset(EMPTY_PET);
  }

  private showMessage(key: 'valid-form' | 'invalid-form', panelClass: string, params = {}) {
    this.snackBar.open(this.transloco.translate(`FORM.${key}`, params), this.transloco.translate('FORM.ok'), {
      duration: 5000,
      panelClass,
    });
  }
}
