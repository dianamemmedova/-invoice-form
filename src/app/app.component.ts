import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder,FormGroup,FormArray, Validators, AbstractControl} from '@angular/forms';

interface InvoiceRecord {
  company: string;
  taxId: string;
  date: string;
  paymentType: string;
  status: string;
  services: { name: string; quantity: number; price: number }[];
  applyVat: boolean;
  total: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  private fb = inject(FormBuilder);

  paymentTypes = ['Nağd', 'Kart', 'Bank köçürməsi'];
  statuses = ['Gözləyir', 'Təsdiqləndi', 'Ləğv edildi'];

  records: InvoiceRecord[] = [];
  submitted = false;

  form: FormGroup = this.fb.group({
    company:     ['', [Validators.required, Validators.minLength(2)]],
    taxId:       ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    date:        ['', Validators.required],
    paymentType: ['', Validators.required],
    status:      ['Gözləyir', Validators.required],
    applyVat:    [false],
    services:    this.fb.array([this.createService()])
  });

  createService(): FormGroup {
    return this.fb.group({
      name:     ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      price:    [0, [Validators.required, Validators.min(0)]]
    });
  }

  get services(): FormArray {
    return this.form.get('services') as FormArray;
  }

  addService(): void {
    this.services.push(this.createService());
  }

  removeService(i: number): void {
    if (this.services.length > 1) this.services.removeAt(i);
  }

  getTotal(): number {
    const rows = this.services.value as { quantity: number; price: number }[];
    const subtotal = rows.reduce((sum, r) => sum + r.quantity * r.price, 0);
    return this.form.get('applyVat')?.value ? subtotal * 1.18 : subtotal;
  }

  getError(ctrl: AbstractControl | null): string {
    if (!ctrl || !ctrl.touched) return '';
    if (ctrl.hasError('required'))   return 'Məcburidir';
    if (ctrl.hasError('minlength'))  return `Min ${ctrl.getError('minlength').requiredLength} hərf`;
    if (ctrl.hasError('min'))        return `Min dəyər: ${ctrl.getError('min').min}`;
    if (ctrl.hasError('pattern'))    return '10 rəqəmli vergi nömrəsi';
    return '';
  }

  onSubmit(): void {
    if (this.form.valid) {
      const v = this.form.value;
      this.records.push({
        company:     v.company,
        taxId:       v.taxId,
        date:        v.date,
        paymentType: v.paymentType,
        status:      v.status,
        services:    v.services,
        applyVat:    v.applyVat,
        total:       this.getTotal()
      });
      this.submitted = true;
      this.form.reset({ status: 'Gözləyir', applyVat: false });
      this.services.clear();
      this.services.push(this.createService());
      setTimeout(() => this.submitted = false, 3000);
    } else {
      this.form.markAllAsTouched();
    }
  }
}