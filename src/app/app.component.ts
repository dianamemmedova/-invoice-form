import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators, AbstractControl } from '@angular/forms';

interface Service {
  name: string;
  price: number;
}

interface Company {
  name: string;
  taxId: string;
}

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
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  private fb = inject(FormBuilder);

  // Mock data
  companies: Company[] = [
    { name: 'ABC Logistics MMC', taxId: '1234567890' },
    { name: 'Delta Cargo ASC', taxId: '9876543210' },
    { name: 'Silk Road Trading MMC', taxId: '4561237890' },
    { name: 'Baku Express LLC', taxId: '7890123456' },
    { name: 'Caspian Freight ASC', taxId: '3216549870' },
  ];

  availableServices: Service[] = [
    { name: 'Yük daşıma', price: 250 },
    { name: 'Anbar saxlama', price: 120 },
    { name: 'Gömrük rəsmiləşdirmə', price: 380 },
    { name: 'Sığorta xidməti', price: 95 },
    { name: 'Ekspeditor xidməti', price: 175 },
    { name: 'Yükün qablaşdırılması', price: 60 },
    { name: 'Çatdırılma xidməti', price: 140 },
  ];

  paymentTypes = ['Nağd', 'Kart', 'Bank köçürməsi'];
  statuses = ['Gözləyir', 'Təsdiqləndi', 'Ləğv edildi'];

  records: InvoiceRecord[] = [];
  submitted = false;

  form: FormGroup = this.fb.group({
    company: ['', Validators.required],
    taxId: [{ value: '', disabled: true }],
    date: ['', Validators.required],
    paymentType: ['', Validators.required],
    status: ['Gözləyir', Validators.required],
    applyVat: [false],
    services: this.fb.array([this.createService()]),
  });

  createService(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      price: [{ value: 0, disabled: true }],
    });
  }

  get services(): FormArray {
    return this.form.get('services') as FormArray;
  }

  // Şirkət seçiləndə taxId avtomatik doldurulsun
  onCompanyChange(event: Event): void {
    const selected = (event.target as HTMLSelectElement).value;
    const company = this.companies.find((c) => c.name === selected);
    this.form.get('taxId')?.setValue(company ? company.taxId : '');
  }

  // Xidmət seçiləndə qiymət avtomatik doldurulsun
  onServiceChange(event: Event, index: number): void {
    const selected = (event.target as HTMLSelectElement).value;
    const service = this.availableServices.find((s) => s.name === selected);
    const group = this.services.at(index) as FormGroup;
    group.get('price')?.setValue(service ? service.price : 0);
  }

  addService(): void {
    this.services.push(this.createService());
  }

  removeService(i: number): void {
    if (this.services.length > 1) this.services.removeAt(i);
  }

  getTotal(): number {
    const rows = this.services.getRawValue() as {
      quantity: number;
      price: number;
    }[];
    const subtotal = rows.reduce((sum, r) => sum + r.quantity * r.price, 0);
    return this.form.get('applyVat')?.value ? subtotal * 1.18 : subtotal;
  }

  getError(ctrl: AbstractControl | null): string {
    if (!ctrl || !ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Məcburidir';
    if (ctrl.hasError('min')) return `Min dəyər: ${ctrl.getError('min').min}`;
    return '';
  }

   getServiceTooltip(services: { name: string; quantity: number; price: number }[]): string {
  return services.slice(2).map(s => `${s.name} (${s.quantity}×${s.price}₼)`).join('\n');
}

  onSubmit(): void {
    if (this.form.valid) {
      const v = this.form.getRawValue();
      this.records.push({
        company: v.company,
        taxId: v.taxId,
        date: v.date,
        paymentType: v.paymentType,
        status: v.status,
        services: v.services,
        applyVat: v.applyVat,
        total: this.getTotal(),
      });
      this.submitted = true;
      this.form.reset({ status: 'Gözləyir', applyVat: false });
      this.form.get('taxId')?.setValue('');
      this.services.clear();
      this.services.push(this.createService());
      setTimeout(() => (this.submitted = false), 3000);
    } else {
      this.form.markAllAsTouched();
    }
  }
}
