import { ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { Product, ProductCard } from '../../shared/product-card/product-card';
import { CatalogService, CategoryConfig, PlanApi } from '../../shared/services/catalog.service';

@Component({
  selector: 'app-category',
  imports: [CommonModule, RouterLink, ProductCard],
  templateUrl: './category.html',
  styleUrl: './category.css'
})
export class Category {
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);

  category?: CategoryConfig;
  products: Product[] = [];
  loading = true;
  error = '';

  constructor(
    route: ActivatedRoute,
    catalogService: CatalogService
  ) {
    route.paramMap.pipe(
      map((params) => params.get('slug') || ''),
      distinctUntilChanged(),
      tap(() => {
        this.loading = true;
        this.error = '';
        this.products = [];
      }),
      switchMap((slug) => {
        this.category = catalogService.getCategory(slug);
        if (!this.category) {
          return of([] as PlanApi[]);
        }

        return catalogService.obtenerPlanes(slug).pipe(
          catchError(() => {
            this.error = 'No se pudieron cargar los planes. Verifica que JSON Server esté disponible.';
            return of([] as PlanApi[]);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((plans) => {
      this.products = plans.map((plan) => catalogService.toProduct(plan));
      this.loading = false;
      this.changeDetector.markForCheck();
    });
  }
}
